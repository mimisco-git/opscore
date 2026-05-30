"""
OpsCore Backend: FastAPI app
Orchestrates the full multi-agent incident response pipeline.
WebSocket streams live agent activity to the React dashboard.
"""

import asyncio
import uuid
import time
from typing import Optional
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from core.models import IncidentContext, IncidentStatus, TriggerIncidentRequest, HumanDecisionRequest
from agents.triage_agent import run_triage
from agents.diagnosis_agent import run_diagnosis
from agents.impact_agent import run_impact
from agents.resolution_agent import run_resolution
from agents.escalation_agent import run_escalation, process_human_decision
from agents.post_mortem_agent import run_post_mortem
from scenarios.demo_scenarios import get_scenario, list_scenarios

app = FastAPI(title="OpsCore API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory incident store
incidents: dict[str, IncidentContext] = {}

# WebSocket connections mapped by incident_id
ws_connections: dict[str, list[WebSocket]] = {}


async def broadcast(incident_id: str, incident: IncidentContext):
    """Broadcast incident state to all connected WebSocket clients."""
    conns = ws_connections.get(incident_id, [])
    if not conns:
        return
    data = incident.model_dump_json()
    dead = []
    for ws in conns:
        try:
            await ws.send_text(data)
        except Exception:
            dead.append(ws)
    for ws in dead:
        conns.remove(ws)


async def run_pipeline(incident: IncidentContext):
    """
    Full 6-agent pipeline. Each step updates state and broadcasts to frontend.
    Pauses at AWAITING_HUMAN if human decision is required.
    """
    try:
        # Phase 1: Triage
        incident = await run_triage(incident)
        incidents[incident.incident_id] = incident
        await broadcast(incident.incident_id, incident)
        await asyncio.sleep(1.5)

        # Phase 2: Diagnosis
        incident = await run_diagnosis(incident)
        incidents[incident.incident_id] = incident
        await broadcast(incident.incident_id, incident)
        await asyncio.sleep(1.5)

        # Phase 3: Impact
        incident = await run_impact(incident)
        incidents[incident.incident_id] = incident
        await broadcast(incident.incident_id, incident)
        await asyncio.sleep(1.5)

        # Phase 4: Resolution
        incident = await run_resolution(incident)
        incidents[incident.incident_id] = incident
        await broadcast(incident.incident_id, incident)
        await asyncio.sleep(1.5)

        # Phase 5: Escalation (may pause for human)
        incident = await run_escalation(incident)
        incidents[incident.incident_id] = incident
        await broadcast(incident.incident_id, incident)

        if incident.status == IncidentStatus.AWAITING_HUMAN:
            # Wait up to 5 minutes for human decision
            for _ in range(300):
                await asyncio.sleep(1)
                current = incidents.get(incident.incident_id)
                if current and current.status == IncidentStatus.POST_MORTEM:
                    incident = current
                    break
            else:
                # Auto-resolve after timeout
                incident.add_log("escalation", "Human response timeout. Auto-executing Option A.")
                incident.human_decision = "auto_timeout_option_a"
                incident.status = IncidentStatus.POST_MORTEM
        else:
            await asyncio.sleep(1.5)

        # Phase 6: Post-Mortem
        incident = await run_post_mortem(incident)
        incidents[incident.incident_id] = incident
        await broadcast(incident.incident_id, incident)

    except Exception as e:
        incident.add_log("system", f"Pipeline error: {str(e)}")
        incidents[incident.incident_id] = incident
        await broadcast(incident.incident_id, incident)


# ---- REST Endpoints ----

@app.get("/health")
async def health():
    return {"status": "ok", "service": "OpsCore", "version": "1.0.0"}


@app.get("/scenarios")
async def get_scenarios():
    return list_scenarios()


@app.post("/incidents/trigger")
async def trigger_incident(req: TriggerIncidentRequest):
    incident_id = str(uuid.uuid4())[:8]

    if req.scenario in ["payment_outage", "compliance_breach", "vendor_offline"]:
        scenario_data = get_scenario(req.scenario)
        if not scenario_data:
            raise HTTPException(status_code=404, detail="Scenario not found")
        incident = IncidentContext(
            incident_id=incident_id,
            title=scenario_data["title"],
            description=scenario_data["description"],
            scenario_type=req.scenario,
        )
    else:
        if not req.title or not req.description:
            raise HTTPException(status_code=400, detail="Custom incidents require title and description")
        incident = IncidentContext(
            incident_id=incident_id,
            title=req.title,
            description=req.description,
            scenario_type="custom",
        )

    incident.add_log("system", f"Incident {incident_id} triggered. Pipeline starting.")
    incidents[incident_id] = incident

    # Run pipeline in background
    asyncio.create_task(run_pipeline(incident))

    return {"incident_id": incident_id, "status": "triggered"}


@app.get("/incidents")
async def list_incidents():
    return [
        {
            "incident_id": inc.incident_id,
            "title": inc.title,
            "severity": inc.severity,
            "status": inc.status,
            "resolved": inc.resolved,
            "created_at": inc.created_at,
            "agents_recruited": inc.agents_recruited,
        }
        for inc in sorted(incidents.values(), key=lambda x: x.created_at, reverse=True)
    ]


@app.get("/incidents/{incident_id}")
async def get_incident(incident_id: str):
    incident = incidents.get(incident_id)
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    return incident.model_dump()


@app.post("/incidents/human-decision")
async def human_decision(req: HumanDecisionRequest):
    incident = incidents.get(req.incident_id)
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    if incident.status != IncidentStatus.AWAITING_HUMAN:
        raise HTTPException(status_code=400, detail="Incident is not awaiting human decision")

    incident = await process_human_decision(incident, req.decision, req.notes or "")
    incidents[req.incident_id] = incident
    await broadcast(req.incident_id, incident)

    # Continue to post-mortem
    asyncio.create_task(_continue_post_mortem(incident))

    return {"status": "decision_received", "decision": req.decision}


async def _continue_post_mortem(incident: IncidentContext):
    await asyncio.sleep(1)
    incident = await run_post_mortem(incident)
    incidents[incident.incident_id] = incident
    await broadcast(incident.incident_id, incident)


@app.delete("/incidents/{incident_id}")
async def delete_incident(incident_id: str):
    if incident_id in incidents:
        del incidents[incident_id]
    return {"status": "deleted"}


# ---- WebSocket ----

@app.websocket("/ws/{incident_id}")
async def websocket_endpoint(websocket: WebSocket, incident_id: str):
    await websocket.accept()

    if incident_id not in ws_connections:
        ws_connections[incident_id] = []
    ws_connections[incident_id].append(websocket)

    # Send current state immediately on connect
    incident = incidents.get(incident_id)
    if incident:
        await websocket.send_text(incident.model_dump_json())

    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        if incident_id in ws_connections:
            ws_connections[incident_id] = [
                ws for ws in ws_connections[incident_id] if ws != websocket
            ]

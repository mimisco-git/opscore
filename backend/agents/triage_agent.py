"""
Triage Agent: The first responder.
Classifies incident severity and type, then dynamically recruits
the right specialist agents into a Band room.
This is the key demo of Band's agent recruitment capability.
"""

import asyncio
from core.models import IncidentContext, IncidentSeverity, IncidentStatus
from core.band_client import band_client
from core.aiml_client import aiml_client

SYSTEM_PROMPT = """You are the Triage Agent in an enterprise incident response system.
Your job is to:
1. Classify the incident severity (low/medium/high/critical)
2. Identify the incident type (infrastructure/security/compliance/vendor/data)
3. Determine which specialist agents to recruit (diagnosis, impact, resolution)
4. Write a clear initial assessment

Respond in this exact format:
SEVERITY: [low/medium/high/critical]
TYPE: [incident type]
AFFECTED: [what systems/users are affected]
AGENTS RECRUITED: [comma-separated agent names]
BAND ROOM: Active. All specialist agents joined.
INITIAL ASSESSMENT: [2-3 sentence assessment]

Be direct, specific, and fast. Time matters."""


async def run_triage(incident: IncidentContext) -> IncidentContext:
    incident.status = IncidentStatus.TRIAGING
    incident.add_log("triage", "Triage Agent activated. Creating Band room...")

    # Step 1: Create Band room for this incident
    room = await band_client.create_room(incident.incident_id, incident.title)
    incident.band_room_id = room["room_id"]
    incident.add_log("triage", f"Band room created: {room['room_id']}")

    # Step 2: Post initial message to Band room
    await band_client.post_message(
        room_id=incident.band_room_id,
        agent_name="triage_agent",
        content=f"INCIDENT DETECTED: {incident.title}\n{incident.description}",
        metadata={"incident_id": incident.incident_id, "phase": "triage_start"}
    )

    # Step 3: Run AI/ML API reasoning
    analysis = await aiml_client.complete(
        agent_type="triage",
        system_prompt=SYSTEM_PROMPT,
        user_message=f"Incident: {incident.title}\nDescription: {incident.description}"
    )

    # Step 4: Parse severity from response
    severity = IncidentSeverity.HIGH
    if "SEVERITY: CRITICAL" in analysis.upper():
        severity = IncidentSeverity.CRITICAL
    elif "SEVERITY: HIGH" in analysis.upper():
        severity = IncidentSeverity.HIGH
    elif "SEVERITY: MEDIUM" in analysis.upper():
        severity = IncidentSeverity.MEDIUM
    elif "SEVERITY: LOW" in analysis.upper():
        severity = IncidentSeverity.LOW

    incident.severity = severity
    incident.triage_result = {
        "analysis": analysis,
        "severity": severity,
        "room_id": incident.band_room_id
    }

    # Step 5: Dynamically recruit specialist agents via Band
    agents_to_recruit = ["diagnosis", "impact", "resolution", "escalation"]
    for agent_type in agents_to_recruit:
        await band_client.recruit_agent(
            room_id=incident.band_room_id,
            agent_type=agent_type,
            context={"incident_id": incident.incident_id, "severity": severity}
        )
        incident.agents_recruited.append(agent_type)
        await asyncio.sleep(0.1)

    incident.add_log(
        "triage",
        f"Severity: {severity.upper()}. Recruited {len(agents_to_recruit)} agents into Band room.",
        {"analysis": analysis, "agents": agents_to_recruit}
    )

    # Step 6: Share triage context in Band room for all agents
    await band_client.share_context(
        room_id=incident.band_room_id,
        context_key="triage_result",
        context_value=incident.triage_result
    )

    # Step 7: Post triage summary to Band room
    await band_client.post_message(
        room_id=incident.band_room_id,
        agent_name="triage_agent",
        content=analysis,
        metadata={"phase": "triage_complete", "severity": severity}
    )

    incident.status = IncidentStatus.DIAGNOSING
    return incident

"""
Diagnosis Agent: Deep root cause investigator.
Reads triage context from Band, investigates root cause,
and shares structured findings back to Band for Impact Agent.
"""

from core.models import IncidentContext, IncidentStatus
from core.band_client import band_client
from core.aiml_client import aiml_client

SYSTEM_PROMPT = """You are the Diagnosis Agent in an enterprise incident response system.
You have access to the triage assessment and must identify the root cause.

Your job:
1. Identify the most likely root cause based on incident type and description
2. Assess confidence level in your diagnosis
3. List what evidence supports your conclusion
4. Share structured findings for the Impact Agent to process

Format your response as:
ROOT CAUSE IDENTIFIED:
[Clear 1-2 sentence root cause statement]

EVIDENCE:
[3-4 bullet points of supporting evidence]

CONFIDENCE: [percentage]%

SHARING FINDINGS to Band room for Impact Agent.

Be technical, specific, and evidence-based."""


async def run_diagnosis(incident: IncidentContext) -> IncidentContext:
    incident.status = IncidentStatus.DIAGNOSING
    incident.add_log("diagnosis", "Diagnosis Agent activated. Reading Band room context...")

    # Read triage context from Band room
    room_context = await band_client.get_room_context(incident.band_room_id)

    # Build prompt from all available context
    triage_summary = ""
    if incident.triage_result:
        triage_summary = incident.triage_result.get("analysis", "")

    user_message = (
        f"Incident: {incident.title}\n"
        f"Description: {incident.description}\n"
        f"Triage Assessment:\n{triage_summary}"
    )

    # Run deep reasoning with gpt-4o (most capable model for root cause)
    analysis = await aiml_client.complete(
        agent_type="diagnosis",
        system_prompt=SYSTEM_PROMPT,
        user_message=user_message
    )

    incident.diagnosis_result = {
        "analysis": analysis,
        "incident_id": incident.incident_id
    }

    # Post findings to Band room
    await band_client.post_message(
        room_id=incident.band_room_id,
        agent_name="diagnosis_agent",
        content=analysis,
        metadata={"phase": "diagnosis_complete"}
    )

    # Share structured context for next agents
    await band_client.share_context(
        room_id=incident.band_room_id,
        context_key="diagnosis_result",
        context_value=incident.diagnosis_result
    )

    incident.add_log(
        "diagnosis",
        "Root cause identified. Findings shared to Band room.",
        {"analysis": analysis}
    )

    incident.status = IncidentStatus.ASSESSING_IMPACT
    return incident

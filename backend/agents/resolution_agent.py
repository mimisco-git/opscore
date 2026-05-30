"""
Resolution Agent: Fix option generator and ranker.
Reads full Band room context (triage + diagnosis + impact),
generates ranked resolution options, and hands off to Escalation Agent.
"""

from core.models import IncidentContext, IncidentStatus
from core.band_client import band_client
from core.aiml_client import aiml_client

SYSTEM_PROMPT = """You are the Resolution Agent in an enterprise incident response system.
You generate and rank concrete fix options based on root cause and business impact.

Your job:
1. Generate 3 distinct resolution options
2. Rank them by speed vs risk tradeoff
3. Give a clear recommendation
4. Hand off to Escalation Agent with context

Format EXACTLY as:
RESOLUTION OPTIONS (ranked):

Option A - [NAME] (ETA: [time], Risk: LOW/MEDIUM/HIGH)
[2 sentence description of what this option does]

Option B - [NAME] (ETA: [time], Risk: LOW/MEDIUM/HIGH)
[2 sentence description]

Option C - [NAME] (ETA: [time], Risk: LOW/MEDIUM/HIGH)
[2 sentence description]

RECOMMENDATION: Option [X]. [One sentence reason].
PASSING TO Escalation Agent with full context.

Be specific and actionable. Options must be genuinely different approaches."""


async def run_resolution(incident: IncidentContext) -> IncidentContext:
    incident.status = IncidentStatus.RESOLVING
    incident.add_log("resolution", "Resolution Agent activated. Generating fix options...")

    # Gather all context from Band room
    triage = incident.triage_result.get("analysis", "") if incident.triage_result else ""
    diagnosis = incident.diagnosis_result.get("analysis", "") if incident.diagnosis_result else ""
    impact = incident.impact_result.get("analysis", "") if incident.impact_result else ""

    user_message = (
        f"Incident: {incident.title}\n"
        f"Severity: {incident.severity}\n\n"
        f"TRIAGE:\n{triage}\n\n"
        f"DIAGNOSIS:\n{diagnosis}\n\n"
        f"IMPACT:\n{impact}"
    )

    analysis = await aiml_client.complete(
        agent_type="resolution",
        system_prompt=SYSTEM_PROMPT,
        user_message=user_message
    )

    # Parse options into structured list
    options = []
    lines = analysis.split("\n")
    current_option = None
    for line in lines:
        if line.startswith("Option A"):
            current_option = {"id": "a", "label": line, "description": ""}
            options.append(current_option)
        elif line.startswith("Option B"):
            current_option = {"id": "b", "label": line, "description": ""}
            options.append(current_option)
        elif line.startswith("Option C"):
            current_option = {"id": "c", "label": line, "description": ""}
            options.append(current_option)
        elif current_option and line.strip():
            current_option["description"] += line.strip() + " "

    incident.resolution_options = options if options else [{"id": "a", "label": "Resolution options", "description": analysis}]

    await band_client.post_message(
        room_id=incident.band_room_id,
        agent_name="resolution_agent",
        content=analysis,
        metadata={"phase": "resolution_complete", "options_count": len(options)}
    )

    await band_client.share_context(
        room_id=incident.band_room_id,
        context_key="resolution_options",
        context_value={"analysis": analysis, "options": options}
    )

    incident.add_log(
        "resolution",
        f"Generated {len(options)} resolution options. Handing off to Escalation Agent.",
        {"options": options}
    )

    incident.status = IncidentStatus.ESCALATING
    return incident

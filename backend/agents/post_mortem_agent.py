"""
Post-Mortem Agent: The closer.
Documents the full incident timeline, lessons learned,
and updates runbooks via Band so future incidents resolve faster.
"""

import time
from core.models import IncidentContext, IncidentStatus
from core.band_client import band_client
from core.aiml_client import aiml_client

SYSTEM_PROMPT = """You are the Post-Mortem Agent in an enterprise incident response system.
After an incident is resolved, you document everything and create action items.

Your job:
1. Summarize the full incident timeline
2. Confirm the resolution that was applied
3. Calculate total impact (revenue, users, SLA)
4. Generate 3 concrete action items to prevent recurrence
5. Update the runbook

Format EXACTLY as:
POST-MORTEM REPORT:
Incident: [title]
Duration: [X minutes Y seconds]
Root cause: [one sentence]
Resolution: [what was done]
Revenue impact: $[amount]
SLA breach: Yes/No ([explanation])

ACTION ITEMS:
1. [Specific preventive action]
2. [Specific monitoring improvement]
3. [Specific process change]

RUNBOOK UPDATED in Band. Incident closed."""


async def run_post_mortem(incident: IncidentContext) -> IncidentContext:
    incident.status = IncidentStatus.POST_MORTEM
    incident.add_log("post_mortem", "Post-Mortem Agent activated. Compiling full incident report...")

    # Gather everything from Band context
    duration_secs = time.time() - incident.created_at
    duration_str = f"{int(duration_secs // 60)} minutes {int(duration_secs % 60)} seconds"

    triage = incident.triage_result.get("analysis", "") if incident.triage_result else ""
    diagnosis = incident.diagnosis_result.get("analysis", "") if incident.diagnosis_result else ""
    impact = incident.impact_result.get("analysis", "") if incident.impact_result else ""
    human_decision = incident.human_decision or "Auto-resolved"

    user_message = (
        f"Incident: {incident.title}\n"
        f"Duration: {duration_str}\n"
        f"Severity: {incident.severity}\n"
        f"Resolution decision: {human_decision}\n\n"
        f"TRIAGE:\n{triage}\n\n"
        f"DIAGNOSIS:\n{diagnosis}\n\n"
        f"IMPACT:\n{impact}"
    )

    analysis = await aiml_client.complete(
        agent_type="post_mortem",
        system_prompt=SYSTEM_PROMPT,
        user_message=user_message
    )

    incident.post_mortem_result = {
        "analysis": analysis,
        "duration": duration_str,
        "resolved_by": human_decision
    }

    # Final Band room messages
    await band_client.post_message(
        room_id=incident.band_room_id,
        agent_name="post_mortem_agent",
        content=analysis,
        metadata={"phase": "post_mortem_complete"}
    )

    await band_client.share_context(
        room_id=incident.band_room_id,
        context_key="post_mortem",
        context_value=incident.post_mortem_result
    )

    incident.resolved = True
    incident.resolved_at = time.time()
    incident.status = IncidentStatus.CLOSED

    incident.add_log(
        "post_mortem",
        f"Incident closed. Duration: {duration_str}. Runbook updated in Band.",
        {"analysis": analysis}
    )

    return incident

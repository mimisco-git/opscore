"""
Escalation Agent: The decision router.
The most important agent for the demo: it decides whether to
loop in a human (with full Band context pre-packaged) or auto-resolve.
This is the human-in-the-loop moment that judges will remember.
"""

from core.models import IncidentContext, IncidentSeverity, IncidentStatus
from core.band_client import band_client
from core.aiml_client import aiml_client

SYSTEM_PROMPT = """You are the Escalation Agent in an enterprise incident response system.
You decide whether to auto-resolve or loop in a human decision-maker.

Rules:
- CRITICAL severity + SLA breach risk = ALWAYS loop in human
- HIGH severity + revenue impact > $10k/min = loop in human
- MEDIUM or LOW severity = consider auto-resolve
- If unsure: loop in human

Format EXACTLY as:
ESCALATION DECISION:
Severity: [level]. SLA breach [imminent/not imminent].
Auto-resolve: RECOMMENDED/NOT RECOMMENDED ([one reason])
ACTION: [Looping in on-call engineer / Executing auto-resolve]
Context package sent: [list what was included]
[If human: Human response window: X minutes before auto-executing Option A.]
HUMAN HAS BEEN NOTIFIED via Band. / AUTO-RESOLVE INITIATED via Band."""


async def run_escalation(incident: IncidentContext) -> IncidentContext:
    incident.status = IncidentStatus.ESCALATING
    incident.add_log("escalation", "Escalation Agent activated. Making routing decision...")

    impact = incident.impact_result.get("analysis", "") if incident.impact_result else ""
    resolution = ""
    if incident.resolution_options:
        resolution = "\n".join([f"{o['label']}: {o['description']}" for o in incident.resolution_options])

    user_message = (
        f"Incident: {incident.title}\n"
        f"Severity: {incident.severity}\n\n"
        f"IMPACT ASSESSMENT:\n{impact}\n\n"
        f"RESOLUTION OPTIONS:\n{resolution}"
    )

    analysis = await aiml_client.complete(
        agent_type="escalation",
        system_prompt=SYSTEM_PROMPT,
        user_message=user_message
    )

    # Determine if human is required
    requires_human = (
        incident.severity in [IncidentSeverity.CRITICAL, IncidentSeverity.HIGH]
        or "loop in human" in analysis.lower()
        or "looping in" in analysis.lower()
        or "NOT RECOMMENDED" in analysis
    )

    incident.requires_human = requires_human
    incident.escalation_result = {
        "analysis": analysis,
        "requires_human": requires_human,
        "decision": "human_required" if requires_human else "auto_resolve"
    }

    await band_client.post_message(
        room_id=incident.band_room_id,
        agent_name="escalation_agent",
        content=analysis,
        metadata={"phase": "escalation_complete", "requires_human": requires_human}
    )

    await band_client.share_context(
        room_id=incident.band_room_id,
        context_key="escalation_result",
        context_value=incident.escalation_result
    )

    if requires_human:
        incident.status = IncidentStatus.AWAITING_HUMAN
        incident.add_log(
            "escalation",
            "Human decision required. Full context packaged and sent via Band. Awaiting response.",
            {"requires_human": True}
        )
    else:
        incident.status = IncidentStatus.AUTO_RESOLVING
        incident.add_log(
            "escalation",
            "Auto-resolve initiated. Executing recommended option via Band.",
            {"requires_human": False}
        )

    return incident


async def process_human_decision(incident: IncidentContext, decision: str, notes: str = "") -> IncidentContext:
    """Called when human makes a decision from the dashboard."""
    incident.human_decision = decision

    await band_client.post_message(
        room_id=incident.band_room_id,
        agent_name="human_operator",
        content=f"HUMAN DECISION: {decision}\nNotes: {notes}",
        metadata={"phase": "human_decision", "decision": decision}
    )

    incident.add_log(
        "human",
        f"Human decision received: {decision}. Proceeding to post-mortem.",
        {"decision": decision, "notes": notes}
    )

    incident.status = IncidentStatus.POST_MORTEM
    return incident

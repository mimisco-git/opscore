"""
Impact Agent: Business impact calculator.
Reads diagnosis from Band, calculates revenue loss, user impact,
SLA exposure, and shares urgency level back to Band.
"""

from core.models import IncidentContext, IncidentStatus
from core.band_client import band_client
from core.aiml_client import aiml_client

SYSTEM_PROMPT = """You are the Impact Agent in an enterprise incident response system.
You assess the business impact of incidents based on diagnosis findings.

Your job:
1. Calculate estimated revenue loss rate (per minute)
2. Estimate number of affected users/systems
3. Assess SLA breach risk and financial exposure
4. Determine time sensitivity for resolution

Format your response EXACTLY as:
BUSINESS IMPACT ANALYSIS:
Revenue loss rate: $[amount]/minute
Users affected: [number] active sessions
SLA breach: YES/NO - [explanation]
SLA penalty exposure: $[amount] if outage exceeds [time]
Elapsed time: [estimate] minutes
Time to SLA breach: [time] remaining
CONTEXT SHARED to Band room. Escalation threshold met/not met.

Use realistic enterprise-scale numbers. Be specific."""


async def run_impact(incident: IncidentContext) -> IncidentContext:
    incident.status = IncidentStatus.ASSESSING_IMPACT
    incident.add_log("impact", "Impact Agent activated. Calculating business exposure...")

    diagnosis_summary = ""
    if incident.diagnosis_result:
        diagnosis_summary = incident.diagnosis_result.get("analysis", "")

    triage_summary = ""
    if incident.triage_result:
        triage_summary = incident.triage_result.get("analysis", "")

    user_message = (
        f"Incident: {incident.title}\n"
        f"Severity: {incident.severity}\n"
        f"Triage: {triage_summary}\n"
        f"Diagnosis: {diagnosis_summary}"
    )

    analysis = await aiml_client.complete(
        agent_type="impact",
        system_prompt=SYSTEM_PROMPT,
        user_message=user_message
    )

    # Parse whether escalation threshold is met
    requires_escalation = (
        incident.severity.value in ["critical", "high"]
        or "SLA breach: YES" in analysis
        or "escalation threshold met" in analysis.lower()
    )

    incident.impact_result = {
        "analysis": analysis,
        "requires_escalation": requires_escalation
    }

    await band_client.post_message(
        room_id=incident.band_room_id,
        agent_name="impact_agent",
        content=analysis,
        metadata={"phase": "impact_complete", "requires_escalation": requires_escalation}
    )

    await band_client.share_context(
        room_id=incident.band_room_id,
        context_key="impact_result",
        context_value=incident.impact_result
    )

    incident.add_log(
        "impact",
        f"Impact calculated. Escalation threshold: {'MET' if requires_escalation else 'NOT MET'}.",
        {"analysis": analysis}
    )

    incident.status = IncidentStatus.RESOLVING
    return incident

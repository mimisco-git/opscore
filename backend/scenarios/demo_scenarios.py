"""
Three pre-loaded demo scenarios for the hackathon judging session.
Each one is designed to showcase a different industry and agent behavior.
Run these from the dashboard for maximum judge impact.
"""

SCENARIOS = {
    "payment_outage": {
        "title": "Payment Gateway Down",
        "description": (
            "Critical: Payment gateway returning 503 errors across all checkout flows. "
            "Error rate spiked to 100% at 23:47 UTC. "
            "Affecting all users attempting to complete purchases. "
            "No fallback payment processor configured. "
            "Support tickets flooding in at 200/minute."
        ),
        "scenario_type": "payment_outage",
        "expected_severity": "critical",
        "demo_notes": "Most dramatic demo. Shows $40k/min revenue loss and SLA breach countdown.",
    },
    "compliance_breach": {
        "title": "PII Data Exposure Detected",
        "description": (
            "Security scan detected potential unauthorized access to customer PII database. "
            "Unusual query patterns observed from internal IP 10.0.4.22 at 02:14 UTC. "
            "Approximately 14,000 customer records may have been accessed. "
            "GDPR and SOC2 compliance implications. "
            "Legal and regulatory notification requirements may apply."
        ),
        "scenario_type": "compliance_breach",
        "expected_severity": "critical",
        "demo_notes": "Shows regulated workflow track. Policy, legal, and risk agents all convene.",
    },
    "vendor_offline": {
        "title": "Critical Vendor API Offline",
        "description": (
            "Primary SMS notification vendor (TwilioConnect) returning connection timeout errors. "
            "Service has been unreachable for 14 minutes. "
            "Affecting two-factor authentication for all users. "
            "User login success rate dropped to 12%. "
            "No secondary SMS provider currently configured."
        ),
        "scenario_type": "vendor_offline",
        "expected_severity": "high",
        "demo_notes": "Shows vendor risk workflow. Resolution agent finds and ranks alternative providers.",
    },
}


def get_scenario(scenario_key: str) -> dict:
    """Get a pre-loaded scenario by key."""
    return SCENARIOS.get(scenario_key, None)


def list_scenarios() -> list[dict]:
    """List all available demo scenarios."""
    return [
        {
            "key": key,
            "title": data["title"],
            "description": data["description"][:120] + "...",
            "expected_severity": data["expected_severity"],
            "demo_notes": data["demo_notes"],
        }
        for key, data in SCENARIOS.items()
    ]

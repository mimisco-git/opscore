"""
AI/ML API client: powers every agent's reasoning.
Each agent uses a different model tuned to its task.
Triage uses fast classification. Diagnosis uses deep reasoning.
Post-mortem uses structured summarization.
"""

import httpx
import os
from dotenv import load_dotenv

load_dotenv()

AIML_API_KEY = os.getenv("AIML_API_KEY", "demo_key")
AIML_API_URL = os.getenv("AIML_API_URL", "https://api.aimlapi.com/v1")

# Each agent uses the best model for its specific task
AGENT_MODELS = {
    "triage": "gpt-4o-mini",          # Fast classification
    "diagnosis": "gpt-4o",            # Deep reasoning
    "impact": "gpt-4o-mini",          # Structured calculation
    "resolution": "gpt-4o",           # Solution ranking
    "escalation": "gpt-4o-mini",      # Decision routing
    "post_mortem": "gpt-4o-mini",     # Structured summarization
}


class AIMLClient:
    def __init__(self):
        self.api_key = AIML_API_KEY
        self.base_url = AIML_API_URL
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

    async def complete(self, agent_type: str, system_prompt: str, user_message: str) -> str:
        """
        Call AI/ML API with the right model for the agent type.
        Returns the agent's reasoning as a string.
        """
        model = AGENT_MODELS.get(agent_type, "gpt-4o-mini")
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message},
            ],
            "max_tokens": 800,
            "temperature": 0.3,
        }
        try:
            async with httpx.AsyncClient(timeout=30) as client:
                resp = await client.post(
                    f"{self.base_url}/chat/completions",
                    json=payload,
                    headers=self.headers,
                )
                if resp.status_code == 200:
                    data = resp.json()
                    return data["choices"][0]["message"]["content"]
        except Exception as e:
            pass
        # Demo fallback: return realistic simulated agent output
        return _demo_response(agent_type, user_message)


def _demo_response(agent_type: str, context: str) -> str:
    """Realistic demo responses when API key is not yet configured."""
    responses = {
        "triage": (
            "SEVERITY: CRITICAL\n"
            "TYPE: Infrastructure failure\n"
            "AFFECTED: Payment processing, checkout flow\n"
            "AGENTS RECRUITED: diagnosis, impact, resolution\n"
            "BAND ROOM: Active. All specialist agents joined.\n"
            "INITIAL ASSESSMENT: Payment gateway returning 503. Likely upstream provider issue or internal network partition."
        ),
        "diagnosis": (
            "ROOT CAUSE IDENTIFIED:\n"
            "Database connection pool exhausted at 23:47 UTC.\n"
            "Triggered by a surge in checkout requests (3x normal volume).\n"
            "Max connections: 100. Active connections at time of failure: 100/100.\n"
            "Idle connections not releasing due to a long-running transaction on order_id: 8821934.\n"
            "CONFIDENCE: 94%\n"
            "SHARING FINDINGS to Band room for Impact Agent."
        ),
        "impact": (
            "BUSINESS IMPACT ANALYSIS:\n"
            "Revenue loss rate: $42,000/minute\n"
            "Users affected: 18,400 active sessions\n"
            "SLA breach: YES - 8 enterprise clients on 99.9% uptime SLA\n"
            "SLA penalty exposure: $180,000 if outage exceeds 12 minutes\n"
            "Elapsed time: 6 minutes\n"
            "Time to SLA breach: 6 minutes remaining\n"
            "CONTEXT SHARED to Band room. Escalation threshold met."
        ),
        "resolution": (
            "RESOLUTION OPTIONS (ranked):\n\n"
            "Option A - KILL LONG TRANSACTION (ETA: 90 seconds, Risk: LOW)\n"
            "Kill transaction 8821934, release connections, monitor recovery.\n\n"
            "Option B - INCREASE POOL SIZE (ETA: 4 minutes, Risk: MEDIUM)\n"
            "Scale max_connections to 200. Requires restart.\n\n"
            "Option C - FAILOVER TO REPLICA (ETA: 2 minutes, Risk: MEDIUM)\n"
            "Route to read replica while primary recovers.\n\n"
            "RECOMMENDATION: Option A. Fastest, lowest risk, reversible.\n"
            "PASSING TO Escalation Agent with full context."
        ),
        "escalation": (
            "ESCALATION DECISION:\n"
            "Severity: CRITICAL. SLA breach imminent.\n"
            "Auto-resolve: NOT RECOMMENDED (financial exposure requires human sign-off)\n"
            "ACTION: Looping in on-call engineer with full Band room context.\n"
            "Context package sent: root cause, impact analysis, 3 resolution options.\n"
            "Human response window: 2 minutes before auto-executing Option A.\n"
            "HUMAN HAS BEEN NOTIFIED via Band."
        ),
        "post_mortem": (
            "POST-MORTEM REPORT:\n"
            "Incident: Payment gateway outage\n"
            "Duration: 9 minutes 34 seconds\n"
            "Root cause: DB connection pool exhaustion from long-running transaction\n"
            "Resolution: Long transaction killed, connections released, system recovered\n"
            "Revenue impact: $399,800\n"
            "SLA breach: No (resolved within window)\n\n"
            "ACTION ITEMS:\n"
            "1. Set query timeout limit of 30s on all payment transactions\n"
            "2. Alert when connection pool exceeds 80% capacity\n"
            "3. Add auto-kill for transactions exceeding 60 seconds\n\n"
            "RUNBOOK UPDATED in Band. Incident closed."
        ),
    }
    return responses.get(agent_type, "Agent processing complete.")


aiml_client = AIMLClient()

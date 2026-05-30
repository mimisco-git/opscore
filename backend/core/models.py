"""
Shared data models for incident state.
Every agent reads and writes to these structures via Band.
"""

from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum
import time


class IncidentSeverity(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class IncidentStatus(str, Enum):
    TRIGGERED = "triggered"
    TRIAGING = "triaging"
    DIAGNOSING = "diagnosing"
    ASSESSING_IMPACT = "assessing_impact"
    RESOLVING = "resolving"
    ESCALATING = "escalating"
    AUTO_RESOLVING = "auto_resolving"
    AWAITING_HUMAN = "awaiting_human"
    RESOLVED = "resolved"
    POST_MORTEM = "post_mortem"
    CLOSED = "closed"


class AgentLog(BaseModel):
    agent: str
    timestamp: float = Field(default_factory=time.time)
    message: str
    metadata: dict = {}


class IncidentContext(BaseModel):
    incident_id: str
    title: str
    description: str
    severity: IncidentSeverity = IncidentSeverity.MEDIUM
    status: IncidentStatus = IncidentStatus.TRIGGERED
    scenario_type: str = "custom"

    band_room_id: Optional[str] = None
    agents_recruited: list[str] = []
    logs: list[AgentLog] = []

    triage_result: Optional[dict] = None
    diagnosis_result: Optional[dict] = None
    impact_result: Optional[dict] = None
    resolution_options: Optional[list[dict]] = None
    escalation_result: Optional[dict] = None
    post_mortem_result: Optional[dict] = None

    requires_human: bool = False
    human_decision: Optional[str] = None
    resolved: bool = False

    created_at: float = Field(default_factory=time.time)
    resolved_at: Optional[float] = None

    def add_log(self, agent: str, message: str, metadata: dict = None):
        self.logs.append(AgentLog(
            agent=agent,
            message=message,
            metadata=metadata or {}
        ))


class TriggerIncidentRequest(BaseModel):
    scenario: str  # "payment_outage" | "compliance_breach" | "vendor_offline" | "custom"
    title: Optional[str] = None
    description: Optional[str] = None


class HumanDecisionRequest(BaseModel):
    incident_id: str
    decision: str  # "approve_option_a" | "approve_option_b" | "approve_option_c" | "escalate_further"
    notes: Optional[str] = None

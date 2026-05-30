const BASE = '/api'

export async function triggerIncident(scenario, custom = {}) {
  const res = await fetch(`${BASE}/incidents/trigger`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ scenario, ...custom }),
  })
  return res.json()
}

export async function listIncidents() {
  const res = await fetch(`${BASE}/incidents`)
  return res.json()
}

export async function getIncident(id) {
  const res = await fetch(`${BASE}/incidents/${id}`)
  return res.json()
}

export async function submitHumanDecision(incidentId, decision, notes = '') {
  const res = await fetch(`${BASE}/incidents/human-decision`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ incident_id: incidentId, decision, notes }),
  })
  return res.json()
}

export async function getScenarios() {
  const res = await fetch(`${BASE}/scenarios`)
  return res.json()
}

export function connectWebSocket(incidentId, onMessage) {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const ws = new WebSocket(`${protocol}//${window.location.host}/ws/${incidentId}`)
  ws.onmessage = (e) => {
    try {
      const data = JSON.parse(e.data)
      onMessage(data)
    } catch (_) {}
  }
  return ws
}

export const SEVERITY_COLORS = {
  critical: 'text-danger',
  high: 'text-warn',
  medium: 'text-yellow-400',
  low: 'text-success',
}

export const SEVERITY_BG = {
  critical: 'bg-red-950 border-danger/40',
  high: 'bg-orange-950 border-warn/40',
  medium: 'bg-yellow-950 border-yellow-500/40',
  low: 'bg-green-950 border-success/40',
}

export const STATUS_LABELS = {
  triggered: 'Triggered',
  triaging: 'Triaging...',
  diagnosing: 'Diagnosing...',
  assessing_impact: 'Assessing Impact...',
  resolving: 'Generating Resolution...',
  escalating: 'Escalating...',
  auto_resolving: 'Auto-Resolving...',
  awaiting_human: 'Awaiting Human Decision',
  post_mortem: 'Post-Mortem...',
  closed: 'Resolved',
}

export const AGENT_ICONS = {
  triage: '🔍',
  diagnosis: '🧬',
  impact: '📊',
  resolution: '⚡',
  escalation: '🚨',
  post_mortem: '📋',
  human: '👤',
  system: '⚙️',
}

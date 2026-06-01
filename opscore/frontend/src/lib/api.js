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

export function connectWebSocket(incidentId, onMessage) {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const ws = new WebSocket(`${protocol}//${window.location.host}/ws/${incidentId}`)
  ws.onmessage = (e) => { try { onMessage(JSON.parse(e.data)) } catch (_) {} }
  return ws
}

export const SEVERITY = {
  critical: { label: 'Critical', badge: 'badge-critical', dot: '#EF4444', glow: 'glow-red' },
  high:     { label: 'High',     badge: 'badge-high',     dot: '#F97316', glow: 'glow-amber' },
  medium:   { label: 'Medium',   badge: 'badge-medium',   dot: '#EAB308', glow: '' },
  low:      { label: 'Low',      badge: 'badge-low',      dot: '#22C55E', glow: 'glow-green' },
}

export const STATUS_LABEL = {
  triggered:        'Triggered',
  triaging:         'Triage in progress',
  diagnosing:       'Diagnosing root cause',
  assessing_impact: 'Assessing business impact',
  resolving:        'Generating resolution options',
  escalating:       'Escalating',
  auto_resolving:   'Auto-resolving',
  awaiting_human:   'Awaiting human decision',
  post_mortem:      'Running post-mortem',
  closed:           'Resolved',
}

export const AGENT_META = {
  triage:      { label: 'Triage',      cls: 'agent-triage',      icon: '◈' },
  diagnosis:   { label: 'Diagnosis',   cls: 'agent-diagnosis',   icon: '◉' },
  impact:      { label: 'Impact',      cls: 'agent-impact',      icon: '◎' },
  resolution:  { label: 'Resolution',  cls: 'agent-resolution',  icon: '◆' },
  escalation:  { label: 'Escalation',  cls: 'agent-escalation',  icon: '◈' },
  post_mortem: { label: 'Post-Mortem', cls: 'agent-post_mortem', icon: '◉' },
  human:       { label: 'Human',       cls: 'agent-human',       icon: '◎' },
  system:      { label: 'System',      cls: 'agent-system',      icon: '◇' },
}

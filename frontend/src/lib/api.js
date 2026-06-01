const BASE = '/api'

export async function triggerIncident(scenario, custom = {}) {
  const res = await fetch(`${BASE}/incidents/trigger`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ scenario, ...custom }),
  })
  return res.json()
}
export async function listIncidents() { return (await fetch(`${BASE}/incidents`)).json() }
export async function getIncident(id) { return (await fetch(`${BASE}/incidents/${id}`)).json() }
export async function submitHumanDecision(incidentId, decision, notes = '') {
  return (await fetch(`${BASE}/incidents/human-decision`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ incident_id: incidentId, decision, notes }),
  })).json()
}
export function connectWebSocket(incidentId, onMessage) {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const ws = new WebSocket(`${protocol}//${window.location.host}/ws/${incidentId}`)
  ws.onmessage = (e) => { try { onMessage(JSON.parse(e.data)) } catch (_) {} }
  return ws
}

export const SEVERITY = {
  critical: { label:'CRITICAL', badge:'badge-critical', color:'#F87171' },
  high:     { label:'HIGH',     badge:'badge-high',     color:'#FBBF24' },
  medium:   { label:'MEDIUM',   badge:'badge-medium',   color:'#FDE68A' },
  low:      { label:'LOW',      badge:'badge-low',      color:'#34D399' },
}
export const STATUS_LABEL = {
  triggered:'Triggered', triaging:'Triage running', diagnosing:'Diagnosing root cause',
  assessing_impact:'Assessing business impact', resolving:'Generating resolution options',
  escalating:'Escalating', auto_resolving:'Auto-resolving',
  awaiting_human:'Awaiting human decision', post_mortem:'Post-mortem', closed:'Resolved',
}
export const AGENT_META = {
  triage:      { label:'Triage',      cls:'agent-triage',      color:'#A78BFA' },
  diagnosis:   { label:'Diagnosis',   cls:'agent-diagnosis',   color:'#93C5FD' },
  impact:      { label:'Impact',      cls:'agent-impact',      color:'#FDE68A' },
  resolution:  { label:'Resolution',  cls:'agent-resolution',  color:'#5EEAD4' },
  escalation:  { label:'Escalation',  cls:'agent-escalation',  color:'#FCA5A5' },
  post_mortem: { label:'Post-Mortem', cls:'agent-post_mortem', color:'#6EE7B7' },
  human:       { label:'Human',       cls:'agent-human',       color:'#FBCFE8' },
  system:      { label:'System',      cls:'agent-system',      color:'#CBD5E1' },
}

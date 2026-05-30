import { useState, useEffect, useRef } from 'react'
import { listIncidents, getIncident, connectWebSocket, SEVERITY_COLORS, STATUS_LABELS } from '../lib/api'
import AgentLog from '../components/AgentLog'
import PipelineView from '../components/PipelineView'
import HumanDecisionPanel from '../components/HumanDecisionPanel'
import ScenarioPanel from '../components/ScenarioPanel'
import IncidentList from '../components/IncidentList'

export default function Dashboard() {
  const [incidents, setIncidents] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [incident, setIncident] = useState(null)
  const wsRef = useRef(null)

  // Poll incident list
  useEffect(() => {
    const refresh = async () => {
      try {
        const data = await listIncidents()
        setIncidents(data)
      } catch (_) {}
    }
    refresh()
    const interval = setInterval(refresh, 3000)
    return () => clearInterval(interval)
  }, [])

  // Connect WebSocket when incident selected
  useEffect(() => {
    if (!selectedId) return
    if (wsRef.current) {
      wsRef.current.close()
    }
    // Load current state immediately
    getIncident(selectedId).then(setIncident).catch(() => {})

    const ws = connectWebSocket(selectedId, (data) => {
      setIncident(data)
    })
    wsRef.current = ws
    return () => ws.close()
  }, [selectedId])

  const handleIncidentTriggered = (id) => {
    setSelectedId(id)
  }

  const isActive = incident && !incident.resolved

  return (
    <div className="min-h-screen bg-bg scan-line">
      {/* Header */}
      <header className="border-b border-border bg-surface/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center text-accent text-sm">
              ⚡
            </div>
            <div>
              <h1 className="text-sm font-semibold text-text font-mono">OpsCore</h1>
              <p className="text-xs text-muted">Self-Healing Enterprise Operations</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="text-muted">Powered by</span>
            <span className="text-accent border border-accent/30 px-2 py-1 rounded">Band</span>
            <span className="text-purple-400 border border-purple-400/30 px-2 py-1 rounded">AI/ML API</span>
            <div className="flex items-center gap-1.5 text-success">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse inline-block"></span>
              System Online
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto px-6 py-5">
        <div className="grid grid-cols-12 gap-4">

          {/* Left sidebar */}
          <div className="col-span-3 space-y-4">
            <ScenarioPanel onIncidentTriggered={handleIncidentTriggered} />

            <div className="bg-panel border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-text">Incidents</span>
                <span className="text-xs font-mono text-muted">{incidents.length} total</span>
              </div>
              <IncidentList
                incidents={incidents}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </div>
          </div>

          {/* Main content */}
          <div className="col-span-9 space-y-4">

            {incident ? (
              <>
                {/* Incident header */}
                <div className="bg-panel border border-border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h2 className="text-base font-semibold text-text">{incident.title}</h2>
                        <span className={`text-sm font-mono font-bold ${SEVERITY_COLORS[incident.severity]}`}>
                          {incident.severity?.toUpperCase()}
                        </span>
                        {isActive && (
                          <span className="flex items-center gap-1.5 text-xs text-accent font-mono">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
                            </span>
                            LIVE
                          </span>
                        )}
                        {incident.resolved && (
                          <span className="text-xs text-success font-mono border border-success/40 px-2 py-0.5 rounded">
                            ✓ RESOLVED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted max-w-2xl">{incident.description}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-xs font-mono text-muted">#{incident.incident_id}</span>
                        <span className="text-xs text-accent font-mono">
                          {STATUS_LABELS[incident.status] || incident.status}
                        </span>
                        {incident.band_room_id && (
                          <span className="text-xs text-muted font-mono">
                            Band: {incident.band_room_id}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quick stats */}
                    <div className="flex gap-3">
                      <div className="bg-bg border border-border rounded p-2 text-center min-w-[80px]">
                        <p className="text-xs text-muted">Agents</p>
                        <p className="text-lg font-mono font-bold text-accent">{incident.agents_recruited?.length || 0}</p>
                      </div>
                      <div className="bg-bg border border-border rounded p-2 text-center min-w-[80px]">
                        <p className="text-xs text-muted">Events</p>
                        <p className="text-lg font-mono font-bold text-text">{incident.logs?.length || 0}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pipeline */}
                <PipelineView incident={incident} />

                {/* Human decision panel (shows when needed) */}
                <HumanDecisionPanel
                  incident={incident}
                  onDecisionMade={() => {}}
                />

                {/* Agent log */}
                <div className="bg-panel border border-border rounded-lg overflow-hidden" style={{ height: '420px' }}>
                  <AgentLog logs={incident.logs || []} isActive={isActive} />
                </div>

                {/* Post-mortem (when resolved) */}
                {incident.post_mortem_result && (
                  <div className="bg-panel border border-success/30 rounded-lg p-5 glow-success">
                    <div className="flex items-center gap-2 mb-3">
                      <span>📋</span>
                      <h3 className="text-sm font-medium text-success">Post-Mortem Report</h3>
                      <span className="ml-auto text-xs font-mono text-success">Saved to Band</span>
                    </div>
                    <pre className="text-xs font-mono text-text leading-relaxed whitespace-pre-wrap">
                      {incident.post_mortem_result.analysis}
                    </pre>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-panel border border-border rounded-lg flex flex-col items-center justify-center" style={{ height: '480px' }}>
                <div className="text-center space-y-3">
                  <div className="text-5xl mb-4">⚡</div>
                  <h3 className="text-base font-medium text-text">OpsCore Ready</h3>
                  <p className="text-sm text-muted max-w-sm">
                    Trigger a demo scenario to watch 6 agents collaborate through Band in real time.
                  </p>
                  <div className="flex items-center gap-2 justify-center text-xs text-muted font-mono mt-4">
                    <span className="text-purple-400">Triage</span>
                    <span>→</span>
                    <span className="text-blue-400">Diagnosis</span>
                    <span>→</span>
                    <span className="text-yellow-400">Impact</span>
                    <span>→</span>
                    <span className="text-accent">Resolution</span>
                    <span>→</span>
                    <span className="text-warn">Escalation</span>
                    <span>→</span>
                    <span className="text-success">Post-Mortem</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

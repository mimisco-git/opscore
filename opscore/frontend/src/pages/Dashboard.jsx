import { useState, useEffect, useRef } from 'react'
import { listIncidents, getIncident, connectWebSocket, SEVERITY, STATUS_LABEL } from '../lib/api'
import AgentLog from '../components/AgentLog'
import PipelineView from '../components/PipelineView'
import HumanDecisionPanel from '../components/HumanDecisionPanel'
import ScenarioPanel from '../components/ScenarioPanel'
import IncidentList from '../components/IncidentList'

function StatCard({ label, value, color = '#3B82F6', sub }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 min-w-[100px]">
      <p className="text-[11px] text-text-muted mb-1">{label}</p>
      <p className="text-[22px] font-semibold mono leading-none" style={{ color }}>{value}</p>
      {sub && <p className="text-[10px] text-text-muted mt-1">{sub}</p>}
    </div>
  )
}

export default function Dashboard() {
  const [incidents, setIncidents] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [incident, setIncident] = useState(null)
  const wsRef = useRef(null)

  useEffect(() => {
    const refresh = async () => { try { setIncidents(await listIncidents()) } catch (_) {} }
    refresh()
    const t = setInterval(refresh, 3000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!selectedId) return
    wsRef.current?.close()
    getIncident(selectedId).then(setIncident).catch(() => {})
    const ws = connectWebSocket(selectedId, setIncident)
    wsRef.current = ws
    return () => ws.close()
  }, [selectedId])

  const isActive = incident && !incident.resolved
  const sev = incident ? (SEVERITY[incident.severity] || SEVERITY.medium) : null
  const elapsed = incident ? Math.floor(Date.now() / 1000 - incident.created_at) : 0
  const elapsedStr = elapsed > 60 ? `${Math.floor(elapsed / 60)}m ${elapsed % 60}s` : `${elapsed}s`

  return (
    <div className="min-h-screen bg-base grid-bg">

      {/* Top nav */}
      <header className="border-b border-white/[0.06] bg-surface/90 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-[1440px] mx-auto px-6 h-12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg border border-blue/30 bg-blue/10 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 1L13 4.5v5L7 13 1 9.5v-5L7 1z" stroke="#3B82F6" strokeWidth="1.2" strokeLinejoin="round"/>
                <path d="M7 1v12M1 4.5l6 3.5 6-3.5" stroke="#3B82F6" strokeWidth="1.2"/>
              </svg>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold text-text/90 tracking-tight">OpsCore</span>
              <span className="text-[11px] text-text-muted border-l border-white/[0.08] pl-2">Self-Healing Enterprise Operations</span>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-text-muted">Powered by</span>
              <span className="mono text-[11px] text-blue border border-blue/25 bg-blue/8 px-2 py-0.5 rounded">Band</span>
              <span className="mono text-[11px] text-purple border border-purple/25 bg-purple/8 px-2 py-0.5 rounded">AI/ML API</span>
            </div>
            <div className="w-px h-4 bg-white/[0.08]" />
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green opacity-60"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green"></span>
              </span>
              <span className="text-[11px] text-green/80">System online</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto px-6 py-4">
        <div className="flex gap-4">

          {/* Sidebar */}
          <div className="w-[280px] shrink-0 space-y-3">
            <ScenarioPanel onIncidentTriggered={(id) => setSelectedId(id)} />

            <div className="glass rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-white/[0.05] flex items-center justify-between">
                <span className="text-[13px] font-medium text-text/90">Incidents</span>
                <span className="mono text-[11px] text-text-muted">{incidents.length}</span>
              </div>
              <div className="p-2 max-h-[320px] overflow-y-auto">
                <IncidentList incidents={incidents} selectedId={selectedId} onSelect={setSelectedId} />
              </div>
            </div>
          </div>

          {/* Main */}
          <div className="flex-1 min-w-0 space-y-3">
            {incident ? (
              <>
                {/* Incident header card */}
                <div className="glass rounded-xl p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap mb-2">
                        <h2 className="text-[16px] font-semibold text-text leading-tight">{incident.title}</h2>
                        <span className={`mono text-[11px] px-2 py-0.5 rounded ${sev.badge}`}>
                          {incident.severity?.toUpperCase()}
                        </span>
                        {isActive ? (
                          <span className="flex items-center gap-1.5 text-[11px] text-blue mono">
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue opacity-60"></span>
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue"></span>
                            </span>
                            live
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-[11px] text-green mono">
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                              <path d="M2 5l2.5 2.5L8 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            resolved
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-text-dim leading-relaxed max-w-2xl">{incident.description}</p>
                      <div className="flex items-center gap-4 mt-2.5">
                        <span className="mono text-[11px] text-text-muted">#{incident.incident_id}</span>
                        <span className="text-white/[0.08]">·</span>
                        <span className="text-[11px] text-blue/70">{STATUS_LABEL[incident.status] || incident.status}</span>
                        {incident.band_room_id && (
                          <>
                            <span className="text-white/[0.08]">·</span>
                            <span className="mono text-[11px] text-text-muted">Band: {incident.band_room_id}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 shrink-0">
                      <StatCard label="Agents" value={incident.agents_recruited?.length || 0} color="#3B82F6" sub="via Band" />
                      <StatCard label="Events" value={incident.logs?.length || 0} color="#CBD5E1" sub="logged" />
                      {isActive && <StatCard label="Elapsed" value={elapsedStr} color="#F59E0B" sub="duration" />}
                    </div>
                  </div>
                </div>

                {/* Pipeline */}
                <PipelineView incident={incident} />

                {/* Human decision */}
                <HumanDecisionPanel incident={incident} onDecisionMade={() => {}} />

                {/* Two column: log + details */}
                <div className="grid grid-cols-5 gap-3">
                  {/* Band room feed */}
                  <div className="col-span-3 glass rounded-xl overflow-hidden" style={{ height: '400px' }}>
                    <AgentLog logs={incident.logs || []} isActive={isActive} />
                  </div>

                  {/* Right panel: agent details */}
                  <div className="col-span-2 space-y-3">
                    {/* Recruited agents */}
                    <div className="glass rounded-xl p-4">
                      <p className="text-[11px] text-text-muted uppercase tracking-wider mb-3">Agents recruited via Band</p>
                      <div className="flex flex-wrap gap-1.5">
                        {incident.agents_recruited?.length > 0 ? incident.agents_recruited.map(a => (
                          <span key={a} className={`mono text-[11px] px-2 py-0.5 rounded agent-${a}`}>{a}</span>
                        )) : (
                          <span className="text-[11px] text-text-muted">Waiting for triage...</span>
                        )}
                      </div>
                    </div>

                    {/* Impact snapshot */}
                    {incident.impact_result && (
                      <div className="glass rounded-xl p-4">
                        <p className="text-[11px] text-text-muted uppercase tracking-wider mb-3">Business impact</p>
                        <pre className="text-[11px] mono text-text-dim leading-relaxed whitespace-pre-wrap">
                          {incident.impact_result.analysis?.split('\n').slice(0, 8).join('\n')}
                        </pre>
                      </div>
                    )}

                    {/* Resolution */}
                    {incident.resolution_options?.length > 0 && (
                      <div className="glass rounded-xl p-4">
                        <p className="text-[11px] text-text-muted uppercase tracking-wider mb-3">Resolution options</p>
                        <div className="space-y-2">
                          {incident.resolution_options.map((opt, i) => (
                            <div key={i} className="rounded-lg bg-black/20 border border-white/[0.05] p-2.5">
                              <p className="text-[11px] mono text-teal truncate">{opt.label}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Post-mortem */}
                {incident.post_mortem_result && (
                  <div className="glass rounded-xl p-5 border-green/20" style={{ borderColor: 'rgba(34,197,94,0.2)' }}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-green/10 border border-green/20 flex items-center justify-center">
                          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                            <path d="M2 7l3 3 6-6" stroke="#22C55E" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                        <span className="text-[13px] font-medium text-green/80">Post-Mortem Report</span>
                      </div>
                      <span className="mono text-[11px] text-green/50 border border-green/15 px-2 py-0.5 rounded">Saved to Band</span>
                    </div>
                    <pre className="text-[11px] mono text-text-dim leading-relaxed whitespace-pre-wrap bg-black/20 rounded-lg p-4 border border-white/[0.04]">
                      {incident.post_mortem_result.analysis}
                    </pre>
                  </div>
                )}
              </>
            ) : (
              /* Empty state */
              <div className="glass rounded-xl flex flex-col items-center justify-center text-center" style={{ height: '500px' }}>
                <div className="w-14 h-14 rounded-2xl border border-white/[0.08] bg-white/[0.02] flex items-center justify-center mb-5">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2L22 7.5v9L12 22 2 16.5v-9L12 2z" stroke="#3B82F6" strokeWidth="1.3" strokeLinejoin="round"/>
                    <path d="M12 2v20M2 7.5l10 6 10-6" stroke="#3B82F6" strokeWidth="1.3" opacity="0.5"/>
                  </svg>
                </div>
                <h3 className="text-[15px] font-semibold text-text/80 mb-2">OpsCore ready</h3>
                <p className="text-[12px] text-text-muted max-w-xs leading-relaxed mb-6">
                  Select a scenario to watch 6 AI agents collaborate through Band in real time to diagnose, assess, and resolve enterprise incidents.
                </p>
                <div className="flex items-center gap-2 text-[11px] mono flex-wrap justify-center max-w-sm">
                  {[
                    ['Triage', '#8B5CF6'],
                    ['Diagnosis', '#3B82F6'],
                    ['Impact', '#EAB308'],
                    ['Resolution', '#14B8A6'],
                    ['Escalation', '#F97316'],
                    ['Post-Mortem', '#22C55E'],
                  ].map(([label, color], i, arr) => (
                    <span key={label} className="flex items-center gap-2">
                      <span style={{ color }}>{label}</span>
                      {i < arr.length - 1 && <span className="text-white/20">→</span>}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

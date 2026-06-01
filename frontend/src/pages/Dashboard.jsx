import { useState, useEffect, useRef } from 'react'
import { listIncidents, getIncident, connectWebSocket, SEVERITY, STATUS_LABEL, AGENT_META } from '../lib/api'
import { sounds } from '../lib/audio'
import AgentLog from '../components/AgentLog'
import PipelineView from '../components/PipelineView'
import HumanDecisionPanel from '../components/HumanDecisionPanel'
import ScenarioPanel from '../components/ScenarioPanel'
import IncidentList from '../components/IncidentList'

function Logo() {
  return (
    <svg width="24" height="24" viewBox="0 0 72 72" fill="none">
      <polygon points="36,4 68,22 68,50 36,68 4,50 4,22" stroke="rgba(79,142,247,0.4)" strokeWidth="1.5" fill="rgba(79,142,247,0.06)"/>
      <circle cx="36" cy="36" r="13" stroke="#4F8EF7" strokeWidth="1.5" fill="rgba(79,142,247,0.1)"/>
      <path d="M28 36l5 5 11-10" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="36" cy="36" r="28" stroke="rgba(79,142,247,0.1)" strokeWidth="0.5" strokeDasharray="3 7" fill="none">
        <animateTransform attributeName="transform" type="rotate" from="0 36 36" to="360 36 36" dur="28s" repeatCount="indefinite"/>
      </circle>
    </svg>
  )
}

function StatCard({ label, value, color, sub }) {
  return (
    <div className="glass-card rounded-xl px-4 py-3 min-w-[88px] text-center">
      <p className="text-2xl font-black leading-none" style={{ color, textShadow:`0 0 14px ${color}50` }}>{value}</p>
      <p className="text-2xs font-bold tracking-wide mt-1.5" style={{ color:'#4A5568', letterSpacing:'0.07em' }}>{label.toUpperCase()}</p>
      {sub && <p className="text-2xs font-medium mt-0.5" style={{ color:'#3D4557' }}>{sub}</p>}
    </div>
  )
}

function Clock() {
  const [t, setT] = useState(new Date())
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i) }, [])
  return <span style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:'11px', fontWeight:600, color:'#3D4557' }}>{t.toISOString().slice(11,19)}Z</span>
}

export default function Dashboard() {
  const [incidents, setIncidents] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [incident, setIncident] = useState(null)
  const wsRef = useRef(null)
  const prevStatus = useRef(null)

  useEffect(() => {
    const refresh = async () => { try { setIncidents(await listIncidents()) } catch (_) {} }
    refresh(); const t = setInterval(refresh, 3000); return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!selectedId) return
    wsRef.current?.close()
    getIncident(selectedId).then(setIncident).catch(() => {})
    const ws = connectWebSocket(selectedId, (data) => {
      setIncident(data)
      if (!muted && data.status !== prevStatus.current) {
        if (data.status === 'awaiting_human') sounds.humanRequired()
        else if (data.status === 'closed') sounds.resolve()
        else if (data.status === 'triaging') sounds.bandConnect()
        else sounds.agentSpawn()
        prevStatus.current = data.status
      }
    })
    wsRef.current = ws; return () => ws.close()
  }, [selectedId])

  const isActive = incident && !incident.resolved
  const sev = incident ? (SEVERITY[incident.severity] || SEVERITY.medium) : null
  const elapsed = incident ? Math.floor(Date.now() / 1000 - incident.created_at) : 0
  const elapsedStr = elapsed > 60 ? `${Math.floor(elapsed/60)}m ${elapsed%60}s` : `${elapsed}s`

  return (
    <div className="min-h-screen pb-10" className="grid-bg">
      <div style={{ position:'fixed', inset:0, pointerEvents:'none', background:'radial-gradient(ellipse 80% 40% at 50% 0%, rgba(79,142,247,0.05) 0%, transparent 60%)' }} />

      {/* Header */}
      <header className="border-b sticky top-0 z-50"
        style={{ borderColor:'rgba(255,255,255,0.07)', background:'rgba(10,10,15,0.97)', backdropFilter:'blur(24px)' }}>
        <div className="max-w-[1480px] mx-auto px-6 h-13 flex items-center justify-between" style={{ height:'52px' }}>
          <div className="flex items-center gap-3">
            <Logo />
            <div>
              <div className="flex items-center gap-2">
                <span style={{ fontSize:'14px', fontWeight:800, letterSpacing:'0.1em', color:'#FFFFFF' }}>OPSCORE</span>
                <span className="text-2xs font-bold px-1.5 py-0.5 rounded" style={{ color:'#4A5568', border:'1px solid rgba(255,255,255,0.08)', letterSpacing:'0.06em' }}>v1.0</span>
              </div>
              <p style={{ fontSize:'10px', fontWeight:600, color:'#3D4557', letterSpacing:'0.12em' }}>SELF-HEALING ENTERPRISE OPERATIONS</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span style={{ fontSize:'12px', fontWeight:600, color:'#3D4557' }}>Powered by</span>
            {[['BAND','#4F8EF7','rgba(79,142,247,0.1)','rgba(79,142,247,0.22)'],['AI/ML API','#A78BFA','rgba(167,139,250,0.1)','rgba(167,139,250,0.22)']].map(([l,c,bg,border]) => (
              <span key={l} style={{ fontSize:'11px', fontWeight:700, letterSpacing:'0.07em', padding:'3px 10px', borderRadius:'6px', color:c, background:bg, border:`1px solid ${border}` }}>{l}</span>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <Clock />
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-50" style={{ background:'#34D399' }} />
                <span className="relative inline-flex rounded-full h-2 w-2" style={{ background:'#34D399' }} />
              </span>
              <span style={{ fontSize:'12px', fontWeight:700, color:'#34D399' }}>Online</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1480px] mx-auto px-6 py-5">
        <div className="flex gap-5">

          {/* Sidebar */}
          <div className="w-[272px] shrink-0 space-y-4 z1">
            <ScenarioPanel onIncidentTriggered={(id) => { setSelectedId(id); sounds.alert() }} />
            <div className="glass-card rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b"
                style={{ borderColor:'rgba(255,255,255,0.07)', background:'rgba(255,255,255,0.02)' }}>
                <div className="flex items-center gap-2">
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                    <rect x="1" y="1" width="11" height="11" rx="2" stroke="#7A8499" strokeWidth="1.1"/>
                    <path d="M3.5 4.5h6M3.5 6.5h4M3.5 8.5h5" stroke="#7A8499" strokeWidth="1" strokeLinecap="round"/>
                  </svg>
                  <span className="text-sm font-bold" style={{ color:'#C8CEDC' }}>Incidents</span>
                </div>
                <span className="text-xs font-bold" style={{ fontFamily:'"JetBrains Mono",monospace', color:'#3D4557' }}>{incidents.length}</span>
              </div>
              <div className="p-2 max-h-[380px] overflow-y-auto log-scroll">
                <IncidentList incidents={incidents} selectedId={selectedId} onSelect={setSelectedId} />
              </div>
            </div>
          </div>

          {/* Main */}
          <div className="flex-1 min-w-0 space-y-4 z1">
            {incident ? (
              <>
                {/* Incident header */}
                <div className="glass-card rounded-xl p-5">
                  <div className="flex items-start justify-between gap-5">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap mb-2">
                        <h2 className="text-xl font-black tracking-tight" style={{ color:'#FFFFFF' }}>{incident.title}</h2>
                        <span className={`text-2xs font-bold px-2 py-0.5 rounded-md badge-${incident.severity}`} style={{ letterSpacing:'0.08em' }}>
                          {sev?.label}
                        </span>
                        {isActive ? (
                          <span className="flex items-center gap-1.5 text-xs font-bold" style={{ color:'#4F8EF7' }}>
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60" style={{ background:'#4F8EF7' }} />
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5" style={{ background:'#4F8EF7' }} />
                            </span>
                            LIVE
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-xs font-bold" style={{ color:'#34D399' }}>
                            <svg width="11" height="11" viewBox="0 0 11 11" fill="none"><path d="M2 5.5l3 3 4-5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            RESOLVED
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium leading-relaxed max-w-2xl" style={{ color:'#7A8499' }}>{incident.description}</p>
                      <div className="flex items-center gap-3 mt-3 text-xs font-semibold flex-wrap">
                        <span style={{ fontFamily:'"JetBrains Mono",monospace', color:'#3D4557' }}>#{incident.incident_id}</span>
                        <span style={{ color:'rgba(255,255,255,0.1)' }}>·</span>
                        <span style={{ color:'#4F8EF7' }}>{STATUS_LABEL[incident.status] || incident.status}</span>
                        {incident.band_room_id && (
                          <>
                            <span style={{ color:'rgba(255,255,255,0.1)' }}>·</span>
                            <span style={{ fontFamily:'"JetBrains Mono",monospace', color:'#3D4557' }}>Band: <span style={{ color:'#4A5568' }}>{incident.band_room_id}</span></span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2.5 shrink-0">
                      <StatCard label="Agents" value={incident.agents_recruited?.length || 0} color="#4F8EF7" sub="via Band" />
                      <StatCard label="Events" value={incident.logs?.length || 0} color="#C8CEDC" sub="logged" />
                      {isActive && <StatCard label="Elapsed" value={elapsedStr} color="#FBBF24" sub="duration" />}
                    </div>
                  </div>
                </div>

                <PipelineView incident={incident} />
                <HumanDecisionPanel incident={incident} onDecisionMade={() => {}} />

                {/* Log + details */}
                <div className="grid grid-cols-5 gap-4">
                  <div className="col-span-3 glass-card rounded-xl overflow-hidden scan-effect" style={{ height:'440px' }}>
                    <AgentLog logs={incident.logs || []} isActive={isActive} />
                  </div>
                  <div className="col-span-2 space-y-4">
                    <div className="glass-card rounded-xl p-4">
                      <p className="text-2xs font-bold tracking-wider mb-3" style={{ color:'#3D4557', letterSpacing:'0.1em' }}>AGENTS RECRUITED VIA BAND</p>
                      <div className="flex flex-wrap gap-1.5">
                        {incident.agents_recruited?.length > 0 ? incident.agents_recruited.map(a => {
                          const m = AGENT_META[a]
                          return <span key={a} className={`text-2xs font-bold px-2 py-1 rounded-md ${m?.cls || 'agent-system'}`} style={{ letterSpacing:'0.05em' }}>{m?.label || a}</span>
                        }) : <span className="text-xs font-medium" style={{ color:'#3D4557' }}>Waiting for triage...</span>}
                      </div>
                    </div>

                    {incident.impact_result && (
                      <div className="glass-card rounded-xl p-4">
                        <p className="text-2xs font-bold tracking-wider mb-3" style={{ color:'#3D4557', letterSpacing:'0.1em' }}>BUSINESS IMPACT</p>
                        <pre className="text-xs font-medium leading-relaxed whitespace-pre-wrap" style={{ fontFamily:'"JetBrains Mono",monospace', color:'#606B80' }}>
                          {incident.impact_result.analysis?.split('\n').slice(0,8).join('\n')}
                        </pre>
                      </div>
                    )}

                    {incident.resolution_options?.length > 0 && (
                      <div className="glass-card rounded-xl p-4">
                        <p className="text-2xs font-bold tracking-wider mb-3" style={{ color:'#3D4557', letterSpacing:'0.1em' }}>RESOLUTION OPTIONS</p>
                        <div className="space-y-2">
                          {incident.resolution_options.map((opt, i) => (
                            <div key={i} className="rounded-lg p-2.5 border" style={{ background:'rgba(45,212,191,0.05)', borderColor:'rgba(45,212,191,0.15)' }}>
                              <p className="text-xs font-semibold truncate" style={{ fontFamily:'"JetBrains Mono",monospace', color:'#2DD4BF' }}>{opt.label}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {incident.post_mortem_result && (
                  <div className="glass-card rounded-xl overflow-hidden glow-green" style={{ borderColor:'rgba(52,211,153,0.2)' }}>
                    <div className="flex items-center justify-between px-5 py-3 border-b"
                      style={{ borderColor:'rgba(52,211,153,0.12)', background:'rgba(52,211,153,0.04)' }}>
                      <div className="flex items-center gap-2.5">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path d="M2.5 7l3.5 3.5 6-7" stroke="#34D399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span className="text-sm font-bold" style={{ color:'#34D399' }}>Post-Mortem Report</span>
                      </div>
                      <span className="text-2xs font-bold px-2.5 py-1 rounded-md border" style={{ color:'#34D399', borderColor:'rgba(52,211,153,0.25)', letterSpacing:'0.06em' }}>SAVED TO BAND</span>
                    </div>
                    <div className="p-5">
                      <pre className="text-sm font-medium leading-relaxed whitespace-pre-wrap" style={{ fontFamily:'"JetBrains Mono",monospace', color:'#7A8499' }}>
                        {incident.post_mortem_result.analysis}
                      </pre>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="glass-card rounded-2xl flex flex-col items-center justify-center text-center scan-effect" style={{ height:'540px' }}>
                <div className="mb-8">
                  <svg width="72" height="72" viewBox="0 0 90 90" fill="none">
                    <polygon points="45,5 83,27 83,63 45,85 7,63 7,27" stroke="rgba(255,255,255,0.07)" strokeWidth="1" fill="rgba(79,142,247,0.04)"/>
                    <circle cx="45" cy="45" r="19" stroke="rgba(79,142,247,0.35)" strokeWidth="1.2" fill="rgba(79,142,247,0.06)"/>
                    <path d="M35 45l6.5 6.5 14-13" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="45" cy="45" r="34" stroke="rgba(79,142,247,0.08)" strokeWidth="0.5" strokeDasharray="3 7" fill="none">
                      <animateTransform attributeName="transform" type="rotate" from="0 45 45" to="360 45 45" dur="25s" repeatCount="indefinite"/>
                    </circle>
                  </svg>
                </div>
                <h3 className="text-xl font-black mb-2 tracking-tight" style={{ color:'#FFFFFF', textShadow:'0 0 20px rgba(79,142,247,0.25)' }}>OpsCore Ready</h3>
                <p className="text-sm font-medium max-w-xs leading-relaxed mb-7" style={{ color:'#4A5568' }}>
                  Select a scenario to deploy the agent network and watch 6 AI agents collaborate through Band in real time.
                </p>
                <div className="flex items-center gap-2.5 text-xs font-bold flex-wrap justify-center max-w-md">
                  {[['Triage','#A78BFA'],['Diagnosis','#4F8EF7'],['Impact','#FBBF24'],['Resolution','#2DD4BF'],['Escalation','#F87171'],['Post-Mortem','#34D399']].map(([l,c],i,arr) => (
                    <span key={l} className="flex items-center gap-2.5">
                      <span style={{ color:c }}>{l}</span>
                      {i < arr.length-1 && <span style={{ color:'rgba(255,255,255,0.1)', fontWeight:400 }}>→</span>}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 border-t z-50 flex items-center justify-between px-6 py-2"
        style={{ background:'rgba(10,10,15,0.98)', borderColor:'rgba(255,255,255,0.07)', backdropFilter:'blur(24px)' }}>
        <div className="flex items-center gap-6" style={{ fontSize:'11px', fontWeight:600, letterSpacing:'0.05em', fontFamily:'"JetBrains Mono",monospace' }}>
          {[['BAND','#34D399','CONNECTED'],['AI/ML API','#34D399','READY'],['AGENTS','#34D399','6 ONLINE'],['INCIDENTS','#7A8499',String(incidents.length)]].map(([k,c,v]) => (
            <span key={k} style={{ color:'#3D4557' }}>{k}: <span style={{ color:c }}>{v}</span></span>
          ))}
        </div>
        <div className="flex items-center gap-2" style={{ fontSize:'11px', fontWeight:600, color:'#3D4557', fontFamily:'"JetBrains Mono",monospace', letterSpacing:'0.04em' }}>
          <span className="w-1.5 h-1.5 rounded-full inline-block animate-pulse" style={{ background:'#34D399' }} />
          SECURE CHANNEL // OPSCORE v1.0.0
        </div>
      </div>
    </div>
  )
}

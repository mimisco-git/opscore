import { useState } from 'react'
import { triggerIncident } from '../lib/api'
import { sounds } from '../lib/audio'

const SCENARIOS = [
  { key:'payment_outage',   title:'Payment Gateway Down',  meta:'$42k/min · 18k users · SLA breach', severity:'critical',
    icon:<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><rect x="1" y="3.5" width="13" height="9" rx="2" stroke="currentColor" strokeWidth="1.3"/><path d="M1 7h13" stroke="currentColor" strokeWidth="1.3"/><path d="M4 10.5h3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><circle cx="11" cy="10.5" r="1" fill="currentColor"/></svg> },
  { key:'compliance_breach',title:'PII Data Exposure',     meta:'14k records · GDPR · SOC2 risk', severity:'critical',
    icon:<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M7.5 1L13 3.5v5c0 3-2.5 5-5.5 5S2 11.5 2 8.5v-5L7.5 1z" stroke="currentColor" strokeWidth="1.3"/><path d="M7.5 5.5v3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><circle cx="7.5" cy="11" r="0.8" fill="currentColor"/></svg> },
  { key:'vendor_offline',   title:'Critical Vendor Offline',meta:'2FA broken · login rate 12%', severity:'high',
    icon:<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M1.5 5C3.5 3 6 2 7.5 2s4 1 6 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><path d="M4 7.5C5 6.5 6.2 6 7.5 6S10 6.5 11 7.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><circle cx="7.5" cy="10.5" r="2" stroke="currentColor" strokeWidth="1.3"/><path d="M2 2l11 11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> },
]

export default function ScenarioPanel({ onIncidentTriggered }) {
  const [loading, setLoading] = useState(null)
  const [custom, setCustom] = useState(false)
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')

  const trigger = async (key) => {
    sounds.alert(); setLoading(key)
    try { const r = await triggerIncident(key); onIncidentTriggered?.(r.incident_id); sounds.agentSpawn() }
    catch (_) {} finally { setLoading(null) }
  }
  const triggerCustom = async () => {
    if (!title || !desc) return; setLoading('custom')
    try { const r = await triggerIncident('custom', { title, description:desc }); onIncidentTriggered?.(r.incident_id); setCustom(false); setTitle(''); setDesc('') }
    catch (_) {} finally { setLoading(null) }
  }

  const sevColor = { critical:'#F87171', high:'#FBBF24' }

  return (
    <div className="glass-card rounded-xl overflow-hidden">
      <div className="flex items-center gap-2.5 px-4 py-3 border-b"
        style={{ borderColor:'rgba(255,255,255,0.07)', background:'rgba(255,255,255,0.02)' }}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M7 1L13 7 7 13 1 7 7 1z" stroke="#7A8499" strokeWidth="1.2"/>
          <path d="M7 4.5V7.5l2 2" stroke="#7A8499" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
        <span className="text-sm font-bold" style={{ color:'#C8CEDC' }}>Trigger Incident</span>
      </div>

      <div className="p-2">
        {SCENARIOS.map((s) => (
          <button key={s.key} onClick={() => trigger(s.key)} disabled={loading !== null}
            onMouseEnter={() => sounds.keystroke()}
            className="w-full flex items-start gap-3 p-3 rounded-lg text-left group disabled:opacity-50 transition-all duration-150"
            style={{ background:'transparent' }}
            onMouseOver={e => e.currentTarget.style.background='rgba(255,255,255,0.04)'}
            onMouseOut={e => e.currentTarget.style.background='transparent'}
          >
            <div className="mt-0.5 shrink-0" style={{ color:sevColor[s.severity] }}>{s.icon}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-sm font-semibold truncate" style={{ color:'#E8EDF5' }}>{s.title}</span>
                <span className={`shrink-0 text-2xs px-1.5 py-0.5 rounded-md badge-${s.severity}`}
                  style={{ letterSpacing:'0.06em' }}>
                  {s.severity.toUpperCase()}
                </span>
              </div>
              <span className="text-xs font-medium" style={{ color:'#4A5568' }}>{s.meta}</span>
            </div>
            {loading === s.key
              ? <div className="shrink-0 mt-1 w-3.5 h-3.5 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor:'rgba(79,142,247,0.4)', borderTopColor:'transparent' }} />
              : <svg className="shrink-0 mt-1 opacity-0 group-hover:opacity-40 transition-opacity" width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6h8M6 3l3 3-3 3" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            }
          </button>
        ))}

        <div className="mt-1.5 px-1">
          {!custom ? (
            <button onClick={() => { sounds.click(); setCustom(true) }}
              className="w-full py-2.5 text-xs font-bold rounded-lg tracking-wider transition-all"
              style={{ color:'#4A5568', border:'1px dashed rgba(255,255,255,0.09)', letterSpacing:'0.06em' }}
              onMouseOver={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.18)'; e.currentTarget.style.color='#7A8499' }}
              onMouseOut={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.09)'; e.currentTarget.style.color='#4A5568' }}
            >
              + Custom Incident
            </button>
          ) : (
            <div className="space-y-2 p-3 rounded-lg border" style={{ background:'rgba(0,0,0,0.25)', borderColor:'rgba(255,255,255,0.08)' }}>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Incident title"
                className="w-full rounded-lg px-3 py-2 text-sm font-medium focus:outline-none placeholder-opacity-50"
                style={{ background:'rgba(0,0,0,0.35)', border:'1px solid rgba(255,255,255,0.09)', color:'#E8EDF5' }}/>
              <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Describe the incident..."
                className="w-full rounded-lg px-3 py-2 text-xs font-medium resize-none h-16 focus:outline-none"
                style={{ background:'rgba(0,0,0,0.35)', border:'1px solid rgba(255,255,255,0.09)', color:'#94A3B8', fontFamily:'"JetBrains Mono",monospace' }}/>
              <div className="flex gap-2">
                <button onClick={triggerCustom} disabled={!title||!desc||loading==='custom'}
                  className="flex-1 py-2 text-xs font-bold rounded-lg tracking-wide btn-primary disabled:opacity-40"
                  style={{ letterSpacing:'0.05em' }}>
                  {loading==='custom' ? 'Triggering...' : 'Trigger'}
                </button>
                <button onClick={() => setCustom(false)} className="px-3 py-2 text-xs font-semibold rounded-lg transition-all"
                  style={{ border:'1px solid rgba(255,255,255,0.09)', color:'#4A5568' }}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

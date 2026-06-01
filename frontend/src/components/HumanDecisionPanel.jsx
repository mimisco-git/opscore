import { useState } from 'react'
import { submitHumanDecision } from '../lib/api'
import { sounds } from '../lib/audio'

export default function HumanDecisionPanel({ incident, onDecisionMade }) {
  const [selected, setSelected] = useState(null)
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!incident || incident.status !== 'awaiting_human') return null
  const options = incident.resolution_options || []

  const handleSubmit = async () => {
    if (!selected) return; sounds.resolve(); setSubmitting(true)
    try { await submitHumanDecision(incident.incident_id, selected, notes); onDecisionMade?.() }
    catch (_) {} finally { setSubmitting(false) }
  }

  return (
    <div className="rounded-xl border animate-fadeup glow-amber"
      style={{ borderColor:'rgba(251,191,36,0.22)', background:'rgba(251,191,36,0.03)' }}>
      <div className="flex items-center justify-between px-5 py-3 border-b"
        style={{ borderColor:'rgba(251,191,36,0.12)', background:'rgba(251,191,36,0.04)' }}>
        <div className="flex items-center gap-2.5">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <path d="M7.5 1.5L13.5 12H1.5L7.5 1.5z" stroke="#FBBF24" strokeWidth="1.4" strokeLinejoin="round"/>
            <path d="M7.5 6v3.5" stroke="#FBBF24" strokeWidth="1.4" strokeLinecap="round"/>
            <circle cx="7.5" cy="11" r="0.9" fill="#FBBF24"/>
          </svg>
          <span className="text-sm font-bold" style={{ color:'#FDE68A' }}>Human Decision Required</span>
        </div>
        <span className="text-2xs font-bold px-2.5 py-1 rounded-md border animate-pulse"
          style={{ color:'#FBBF24', borderColor:'rgba(251,191,36,0.3)', background:'rgba(251,191,36,0.1)', letterSpacing:'0.08em' }}>
          AWAITING INPUT
        </span>
      </div>

      <div className="p-5">
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { label:'Root Cause', val:incident.diagnosis_result?.analysis?.split('\n').find(l => l.trim() && !l.includes(':')) || 'See feed' },
            { label:'Revenue Impact', val:incident.impact_result?.analysis?.match(/\$[\d,]+\/minute/)?.[0] || 'See feed' },
            { label:'SLA Status', val:incident.impact_result?.analysis?.includes('SLA breach: YES') ? 'BREACH RISK' : 'Monitored' },
          ].map(({ label, val }) => (
            <div key={label} className="rounded-lg p-3 border" style={{ background:'rgba(0,0,0,0.25)', borderColor:'rgba(251,191,36,0.1)' }}>
              <p className="text-2xs font-bold tracking-wider mb-1.5" style={{ color:'#4A5568', letterSpacing:'0.08em' }}>{label.toUpperCase()}</p>
              <p className="text-xs font-semibold truncate" style={{ color:'#FDE68A' }}>{val}</p>
            </div>
          ))}
        </div>

        <p className="text-2xs font-bold tracking-wider mb-2.5" style={{ color:'#3D4557', letterSpacing:'0.1em' }}>SELECT RESOLUTION OPTION</p>
        <div className="space-y-2 mb-4">
          {options.length > 0 ? options.map(opt => {
            const val = `approve_option_${opt.id}`, isSel = selected === val
            return (
              <button key={opt.id} onClick={() => { setSelected(val); sounds.click() }}
                className="w-full text-left p-3.5 rounded-xl border transition-all duration-150"
                style={{ borderColor:isSel ? '#4F8EF7' : 'rgba(255,255,255,0.08)', background:isSel ? 'rgba(79,142,247,0.1)' : 'rgba(0,0,0,0.2)', boxShadow:isSel ? '0 0 16px rgba(79,142,247,0.15)' : 'none' }}>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-all"
                    style={{ borderColor:isSel ? '#4F8EF7' : 'rgba(255,255,255,0.2)', background:isSel ? '#4F8EF7' : 'transparent' }}>
                    {isSel && <div className="w-1.5 h-1.5 rounded-full" style={{ background:'#0A0A0F' }} />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color:'#E8EDF5', fontFamily:'"JetBrains Mono",monospace' }}>{opt.label}</p>
                    {opt.description && <p className="text-xs font-medium mt-1 leading-relaxed" style={{ color:'#7A8499' }}>{opt.description}</p>}
                  </div>
                </div>
              </button>
            )
          }) : (
            <button onClick={() => { setSelected('approve_option_a'); sounds.click() }}
              className="w-full text-left p-3.5 rounded-xl border transition-all"
              style={{ borderColor:selected==='approve_option_a' ? '#4F8EF7' : 'rgba(255,255,255,0.08)', background:selected==='approve_option_a' ? 'rgba(79,142,247,0.1)' : 'rgba(0,0,0,0.2)' }}>
              <span className="text-sm font-semibold" style={{ color:'#E8EDF5' }}>Execute recommended resolution</span>
            </button>
          )}
          <button onClick={() => { setSelected('escalate_further'); sounds.click() }}
            className="w-full text-left p-3.5 rounded-xl border transition-all"
            style={{ borderColor:selected==='escalate_further' ? '#F87171' : 'rgba(255,255,255,0.08)', background:selected==='escalate_further' ? 'rgba(248,113,113,0.08)' : 'rgba(0,0,0,0.2)' }}>
            <div className="flex items-center gap-2">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 10V2M3 5l3-3 3 3" stroke={selected==='escalate_further' ? '#F87171' : 'rgba(248,113,113,0.4)'} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="text-sm font-semibold" style={{ color:selected==='escalate_further' ? '#F87171' : 'rgba(248,113,113,0.5)' }}>Escalate further up the chain</span>
            </div>
          </button>
        </div>

        <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Add notes for post-mortem record (optional)..."
          className="w-full rounded-xl px-4 py-3 text-xs font-medium resize-none h-14 mb-4 focus:outline-none"
          style={{ background:'rgba(0,0,0,0.25)', border:'1px solid rgba(255,255,255,0.08)', color:'#7A8499', fontFamily:'"JetBrains Mono",monospace' }}/>

        <button onClick={handleSubmit} disabled={!selected||submitting}
          className={`w-full py-3 rounded-xl text-sm font-bold tracking-wide transition-all disabled:opacity-40 ${selected&&!submitting ? 'btn-primary' : ''}`}
          style={!selected||submitting ? { background:'rgba(255,255,255,0.04)', color:'#4A5568', border:'1px solid rgba(255,255,255,0.08)' } : { letterSpacing:'0.05em' }}>
          {submitting ? 'Submitting decision...' : 'Confirm Decision via Band'}
        </button>
      </div>
    </div>
  )
}

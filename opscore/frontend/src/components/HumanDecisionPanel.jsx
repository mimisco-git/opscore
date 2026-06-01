import { useState } from 'react'
import { submitHumanDecision } from '../lib/api'

export default function HumanDecisionPanel({ incident, onDecisionMade }) {
  const [selected, setSelected] = useState(null)
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!incident || incident.status !== 'awaiting_human') return null

  const options = incident.resolution_options || []

  const handleSubmit = async () => {
    if (!selected) return
    setSubmitting(true)
    try {
      await submitHumanDecision(incident.incident_id, selected, notes)
      onDecisionMade?.()
    } catch (_) {} finally { setSubmitting(false) }
  }

  return (
    <div className="rounded-xl border border-amber/25 bg-amber/[0.04] p-5 animate-fadeup">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber/10 border border-amber/20 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1.5L12.5 11H1.5L7 1.5z" stroke="#F59E0B" strokeWidth="1.2" strokeLinejoin="round"/>
              <path d="M7 5.5v3" stroke="#F59E0B" strokeWidth="1.2" strokeLinecap="round"/>
              <circle cx="7" cy="10" r="0.75" fill="#F59E0B"/>
            </svg>
          </div>
          <div>
            <h3 className="text-[13px] font-semibold text-text/90">Human Decision Required</h3>
            <p className="text-[11px] text-text-muted mt-0.5">All agents have completed analysis. Select a resolution to proceed.</p>
          </div>
        </div>
        <span className="mono text-[10px] text-amber bg-amber/10 border border-amber/20 px-2 py-1 rounded animate-pulse">
          AWAITING INPUT
        </span>
      </div>

      {/* Context cards */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {[
          { label: 'Root cause', value: incident.diagnosis_result?.analysis?.split('\n').find(l => l.trim() && !l.startsWith('ROOT')) || 'See feed' },
          { label: 'Revenue impact', value: incident.impact_result?.analysis?.match(/\$[\d,]+\/minute/)?.[0] || 'See feed' },
          { label: 'SLA status', value: incident.impact_result?.analysis?.includes('SLA breach: YES') ? 'BREACH RISK' : 'Monitored' },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-lg bg-black/20 border border-white/[0.05] p-3">
            <p className="text-[10px] text-text-muted uppercase tracking-wider mb-1">{label}</p>
            <p className="text-[11px] mono text-text/70 truncate">{value}</p>
          </div>
        ))}
      </div>

      {/* Options */}
      <div className="space-y-2 mb-4">
        <p className="text-[11px] text-text-muted uppercase tracking-wider">Resolution options</p>
        {options.length > 0 ? options.map((opt) => {
          const val = `approve_option_${opt.id}`
          const isSelected = selected === val
          return (
            <button
              key={opt.id}
              onClick={() => setSelected(val)}
              className={`w-full text-left p-3.5 rounded-lg border transition-all duration-150 ${
                isSelected
                  ? 'border-blue/40 bg-blue/[0.08]'
                  : 'border-white/[0.07] bg-black/20 hover:border-white/15'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 w-4 h-4 rounded-full border-2 shrink-0 transition-all flex items-center justify-center ${
                  isSelected ? 'border-blue bg-blue' : 'border-white/20'
                }`}>
                  {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
                <div>
                  <p className="text-[12px] font-medium mono text-text/85">{opt.label}</p>
                  {opt.description && <p className="text-[11px] text-text-muted mt-1 leading-relaxed">{opt.description}</p>}
                </div>
              </div>
            </button>
          )
        }) : (
          <button
            onClick={() => setSelected('approve_option_a')}
            className={`w-full text-left p-3.5 rounded-lg border transition-all ${
              selected === 'approve_option_a' ? 'border-blue/40 bg-blue/[0.08]' : 'border-white/[0.07] bg-black/20 hover:border-white/15'
            }`}
          >
            <span className="text-[12px] mono text-text/80">Execute recommended resolution</span>
          </button>
        )}

        <button
          onClick={() => setSelected('escalate_further')}
          className={`w-full text-left p-3.5 rounded-lg border transition-all ${
            selected === 'escalate_further' ? 'border-red/40 bg-red/[0.06]' : 'border-white/[0.07] bg-black/20 hover:border-white/15'
          }`}
        >
          <div className="flex items-center gap-2">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M6 9V3M3 6l3-3 3 3" stroke={selected === 'escalate_further' ? '#EF4444' : '#64748B'} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-[12px] mono text-text-dim">Escalate further up the chain</span>
          </div>
        </button>
      </div>

      {/* Notes */}
      <textarea
        value={notes}
        onChange={e => setNotes(e.target.value)}
        placeholder="Add notes for the post-mortem record (optional)..."
        className="w-full bg-black/20 border border-white/[0.07] rounded-lg px-3 py-2.5 text-[11px] mono text-text placeholder-text-muted resize-none h-14 mb-3 focus:outline-none focus:border-blue/30"
      />

      <button
        onClick={handleSubmit}
        disabled={!selected || submitting}
        className={`w-full py-2.5 rounded-lg text-[13px] font-medium transition-all ${
          selected && !submitting
            ? 'bg-blue hover:bg-blue-dim text-white'
            : 'bg-white/[0.04] text-text-muted cursor-not-allowed border border-white/[0.06]'
        }`}
      >
        {submitting ? 'Submitting decision...' : 'Confirm decision via Band'}
      </button>
    </div>
  )
}

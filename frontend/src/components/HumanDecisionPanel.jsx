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
    } catch (e) {
      console.error(e)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-panel border-2 border-warn/60 rounded-lg p-5 glow-warn animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-2xl">🚨</span>
        <div>
          <h3 className="font-medium text-text">Human Decision Required</h3>
          <p className="text-xs text-muted">
            All agents have completed analysis. Full context is available below.
            Select a resolution option to proceed.
          </p>
        </div>
        <span className="ml-auto text-xs font-mono text-warn border border-warn/40 px-2 py-1 rounded animate-pulse">
          AWAITING INPUT
        </span>
      </div>

      {/* Agent context summary */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {[
          { label: 'Root Cause', value: incident.diagnosis_result?.analysis?.split('\n')[0] || 'See log' },
          { label: 'Revenue Impact', value: incident.impact_result?.analysis?.match(/\$[\d,k]+\/minute/)?.[0] || 'See log' },
          { label: 'SLA Risk', value: incident.impact_result?.analysis?.includes('SLA breach: YES') ? 'BREACH RISK' : 'Monitored' },
        ].map(({ label, value }) => (
          <div key={label} className="bg-bg rounded p-3 border border-border">
            <p className="text-xs text-muted mb-1">{label}</p>
            <p className="text-xs font-mono text-text truncate">{value}</p>
          </div>
        ))}
      </div>

      {/* Resolution options */}
      <div className="space-y-2 mb-4">
        <p className="text-xs text-muted uppercase tracking-wider">Select Resolution Option</p>
        {options.length > 0 ? options.map((opt) => (
          <button
            key={opt.id}
            onClick={() => setSelected(`approve_option_${opt.id}`)}
            className={`
              w-full text-left p-3 rounded border transition-all
              ${selected === `approve_option_${opt.id}`
                ? 'border-accent bg-cyan-950/50 text-accent'
                : 'border-border bg-bg text-text hover:border-accent/50'}
            `}
          >
            <div className="flex items-start gap-2">
              <span className={`w-4 h-4 rounded-full border-2 mt-0.5 flex-shrink-0 transition-colors
                ${selected === `approve_option_${opt.id}` ? 'border-accent bg-accent' : 'border-muted'}`} />
              <div>
                <p className="text-sm font-mono font-medium">{opt.label}</p>
                {opt.description && (
                  <p className="text-xs text-muted mt-1">{opt.description}</p>
                )}
              </div>
            </div>
          </button>
        )) : (
          <button
            onClick={() => setSelected('approve_option_a')}
            className={`w-full text-left p-3 rounded border transition-all
              ${selected === 'approve_option_a' ? 'border-accent bg-cyan-950/50' : 'border-border bg-bg hover:border-accent/50'}`}
          >
            <span className="text-sm font-mono">Execute recommended resolution</span>
          </button>
        )}

        <button
          onClick={() => setSelected('escalate_further')}
          className={`w-full text-left p-3 rounded border transition-all
            ${selected === 'escalate_further' ? 'border-warn bg-orange-950/50 text-warn' : 'border-border bg-bg text-muted hover:border-warn/50'}`}
        >
          <div className="flex items-center gap-2">
            <span className="text-warn">↑</span>
            <span className="text-sm font-mono">Escalate further up the chain</span>
          </div>
        </button>
      </div>

      {/* Notes */}
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Optional: add notes for post-mortem record..."
        className="w-full bg-bg border border-border rounded p-2 text-sm text-text placeholder-muted resize-none h-16 mb-3 font-mono text-xs focus:outline-none focus:border-accent/50"
      />

      <button
        onClick={handleSubmit}
        disabled={!selected || submitting}
        className={`
          w-full py-2.5 rounded font-medium text-sm transition-all
          ${selected && !submitting
            ? 'bg-accent text-bg hover:bg-accent/90 glow-accent'
            : 'bg-surface text-muted cursor-not-allowed border border-border'}
        `}
      >
        {submitting ? 'Submitting...' : 'Confirm Decision via Band'}
      </button>
    </div>
  )
}

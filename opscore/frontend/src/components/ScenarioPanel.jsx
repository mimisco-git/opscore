import { useState } from 'react'
import { triggerIncident } from '../lib/api'

const SCENARIOS = [
  {
    key: 'payment_outage',
    title: 'Payment Gateway Down',
    meta: '$42k/min · 18k users · SLA breach',
    severity: 'critical',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="1" y="4" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.2"/>
        <path d="M1 7h14" stroke="currentColor" strokeWidth="1.2"/>
        <path d="M4 10.5h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    key: 'compliance_breach',
    title: 'PII Data Exposure',
    meta: '14k records · GDPR risk · SOC2',
    severity: 'critical',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 1.5L13.5 4v4c0 3-2.5 5.5-5.5 6C5 13.5 2.5 11 2.5 8V4L8 1.5z" stroke="currentColor" strokeWidth="1.2"/>
        <path d="M8 5.5v3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        <circle cx="8" cy="10.5" r="0.75" fill="currentColor"/>
      </svg>
    ),
  },
  {
    key: 'vendor_offline',
    title: 'Critical Vendor Offline',
    meta: '2FA broken · 12% login rate',
    severity: 'high',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M2 5.5C4 3.5 7 2.5 8 2.5s4 1 6 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        <path d="M4.5 8c.9-1 2.1-1.5 3.5-1.5s2.6.5 3.5 1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        <circle cx="8" cy="11" r="1.5" stroke="currentColor" strokeWidth="1.2"/>
        <path d="M2 2l12 12" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
    ),
  },
]

const SEV_STYLE = {
  critical: 'badge-critical',
  high: 'badge-high',
}

export default function ScenarioPanel({ onIncidentTriggered }) {
  const [loading, setLoading] = useState(null)
  const [custom, setCustom] = useState(false)
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')

  const trigger = async (key) => {
    setLoading(key)
    try {
      const r = await triggerIncident(key)
      onIncidentTriggered?.(r.incident_id)
    } catch (_) {} finally { setLoading(null) }
  }

  const triggerCustom = async () => {
    if (!title || !desc) return
    setLoading('custom')
    try {
      const r = await triggerIncident('custom', { title, description: desc })
      onIncidentTriggered?.(r.incident_id)
      setCustom(false); setTitle(''); setDesc('')
    } catch (_) {} finally { setLoading(null) }
  }

  return (
    <div className="glass rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-white/[0.05]">
        <span className="text-[13px] font-medium text-text/90">Trigger Incident</span>
        <p className="text-[11px] text-text-muted mt-0.5">Select a scenario to run the agent pipeline</p>
      </div>

      <div className="p-2">
        {SCENARIOS.map((s) => (
          <button
            key={s.key}
            onClick={() => trigger(s.key)}
            disabled={loading !== null}
            className="w-full flex items-start gap-3 p-3 rounded-lg text-left transition-all duration-150 hover:bg-white/[0.04] group disabled:opacity-50"
          >
            <div className={`mt-0.5 shrink-0 ${s.severity === 'critical' ? 'text-red/70' : 'text-amber/70'} group-hover:text-current transition-colors`}>
              {s.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[12.5px] font-medium text-text/80 group-hover:text-text transition-colors truncate">{s.title}</span>
                <span className={`shrink-0 text-[10px] mono px-1.5 py-0.5 rounded ${SEV_STYLE[s.severity]}`}>
                  {s.severity}
                </span>
              </div>
              <span className="text-[11px] text-text-muted">{s.meta}</span>
            </div>
            {loading === s.key ? (
              <div className="shrink-0 w-3 h-3 rounded-full border border-blue/40 border-t-blue animate-spin mt-1" />
            ) : (
              <svg className="shrink-0 mt-1 opacity-0 group-hover:opacity-40 transition-opacity" width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2.5 6h7M7 3.5L9.5 6 7 8.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </button>
        ))}

        <div className="mt-1 px-1">
          {!custom ? (
            <button
              onClick={() => setCustom(true)}
              className="w-full py-2 text-[11px] text-text-muted border border-dashed border-white/[0.08] rounded-lg hover:border-white/20 hover:text-text/60 transition-all"
            >
              + Custom incident
            </button>
          ) : (
            <div className="space-y-2 p-3 rounded-lg bg-white/[0.03] border border-white/[0.06]">
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Incident title"
                className="w-full bg-black/30 border border-white/[0.08] rounded px-2.5 py-2 text-[12px] text-text placeholder-text-muted focus:outline-none focus:border-blue/40"
              />
              <textarea
                value={desc}
                onChange={e => setDesc(e.target.value)}
                placeholder="Describe the incident..."
                className="w-full bg-black/30 border border-white/[0.08] rounded px-2.5 py-2 text-[11px] mono text-text placeholder-text-muted resize-none h-20 focus:outline-none focus:border-blue/40"
              />
              <div className="flex gap-2">
                <button
                  onClick={triggerCustom}
                  disabled={!title || !desc || loading === 'custom'}
                  className="flex-1 py-1.5 bg-blue text-white text-[12px] font-medium rounded hover:bg-blue-dim transition-colors disabled:opacity-40"
                >
                  {loading === 'custom' ? 'Triggering...' : 'Trigger'}
                </button>
                <button
                  onClick={() => setCustom(false)}
                  className="px-3 py-1.5 border border-white/[0.08] text-text-muted text-[12px] rounded hover:text-text transition-colors"
                >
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

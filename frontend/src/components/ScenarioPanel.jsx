import { useState } from 'react'
import { triggerIncident } from '../lib/api'

const SCENARIOS = [
  {
    key: 'payment_outage',
    icon: '💳',
    title: 'Payment Gateway Down',
    description: '$42k/min revenue loss. 18k users affected. SLA breach imminent.',
    severity: 'CRITICAL',
    severityClass: 'text-danger border-danger/40 bg-red-950/50',
  },
  {
    key: 'compliance_breach',
    icon: '🔐',
    title: 'PII Data Exposure',
    description: '14k customer records potentially accessed. GDPR and SOC2 implications.',
    severity: 'CRITICAL',
    severityClass: 'text-danger border-danger/40 bg-red-950/50',
  },
  {
    key: 'vendor_offline',
    icon: '📡',
    title: 'Critical Vendor Offline',
    description: 'SMS provider down. 2FA broken. User login success rate: 12%.',
    severity: 'HIGH',
    severityClass: 'text-warn border-warn/40 bg-orange-950/50',
  },
]

export default function ScenarioPanel({ onIncidentTriggered }) {
  const [loading, setLoading] = useState(null)
  const [customMode, setCustomMode] = useState(false)
  const [customTitle, setCustomTitle] = useState('')
  const [customDesc, setCustomDesc] = useState('')

  const handleTrigger = async (scenarioKey) => {
    setLoading(scenarioKey)
    try {
      const result = await triggerIncident(scenarioKey)
      onIncidentTriggered?.(result.incident_id)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(null)
    }
  }

  const handleCustomTrigger = async () => {
    if (!customTitle || !customDesc) return
    setLoading('custom')
    try {
      const result = await triggerIncident('custom', { title: customTitle, description: customDesc })
      onIncidentTriggered?.(result.incident_id)
      setCustomMode(false)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="bg-panel border border-border rounded-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-medium text-text">Trigger Incident</h3>
          <p className="text-xs text-muted mt-0.5">Select a demo scenario or create a custom incident</p>
        </div>
      </div>

      <div className="space-y-2 mb-3">
        {SCENARIOS.map((s) => (
          <button
            key={s.key}
            onClick={() => handleTrigger(s.key)}
            disabled={loading !== null}
            className="w-full text-left p-3 bg-bg border border-border rounded hover:border-accent/40 transition-all group relative overflow-hidden"
          >
            <div className="flex items-start gap-3">
              <span className="text-xl">{s.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-sm font-medium text-text group-hover:text-accent transition-colors">
                    {s.title}
                  </span>
                  <span className={`text-xs font-mono px-1.5 py-0.5 rounded border ${s.severityClass}`}>
                    {s.severity}
                  </span>
                </div>
                <p className="text-xs text-muted">{s.description}</p>
              </div>
              {loading === s.key ? (
                <span className="text-accent text-xs font-mono animate-pulse">Triggering...</span>
              ) : (
                <span className="text-muted text-xs group-hover:text-accent transition-colors">▶</span>
              )}
            </div>
          </button>
        ))}
      </div>

      {!customMode ? (
        <button
          onClick={() => setCustomMode(true)}
          className="w-full py-2 text-xs text-muted border border-dashed border-border rounded hover:border-accent/40 hover:text-accent transition-all"
        >
          + Custom incident
        </button>
      ) : (
        <div className="space-y-2 border border-border rounded p-3 bg-bg">
          <input
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder="Incident title..."
            className="w-full bg-surface border border-border rounded px-2 py-1.5 text-sm text-text placeholder-muted focus:outline-none focus:border-accent/50"
          />
          <textarea
            value={customDesc}
            onChange={(e) => setCustomDesc(e.target.value)}
            placeholder="Describe the incident..."
            className="w-full bg-surface border border-border rounded px-2 py-1.5 text-xs font-mono text-text placeholder-muted resize-none h-16 focus:outline-none focus:border-accent/50"
          />
          <div className="flex gap-2">
            <button
              onClick={handleCustomTrigger}
              disabled={!customTitle || !customDesc || loading === 'custom'}
              className="flex-1 py-1.5 bg-accent text-bg text-xs font-medium rounded hover:bg-accent/90 disabled:opacity-40"
            >
              {loading === 'custom' ? 'Triggering...' : 'Trigger'}
            </button>
            <button
              onClick={() => setCustomMode(false)}
              className="px-3 py-1.5 border border-border text-muted text-xs rounded hover:text-text"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

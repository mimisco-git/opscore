import { SEVERITY_COLORS, STATUS_LABELS } from '../lib/api'

export default function IncidentList({ incidents, selectedId, onSelect }) {
  if (!incidents || incidents.length === 0) {
    return (
      <div className="flex items-center justify-center h-24 text-muted text-xs font-mono">
        No incidents yet
      </div>
    )
  }

  return (
    <div className="space-y-1">
      {incidents.map((inc) => (
        <button
          key={inc.incident_id}
          onClick={() => onSelect(inc.incident_id)}
          className={`
            w-full text-left p-3 rounded border transition-all
            ${selectedId === inc.incident_id
              ? 'border-accent/60 bg-cyan-950/30'
              : 'border-border bg-bg hover:border-border/80'}
          `}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-text truncate">{inc.title}</p>
              <p className={`text-xs font-mono mt-0.5 ${SEVERITY_COLORS[inc.severity] || 'text-muted'}`}>
                {inc.severity?.toUpperCase()}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className={`
                text-xs font-mono px-1.5 py-0.5 rounded
                ${inc.resolved ? 'text-success bg-green-950/50' : 'text-accent bg-cyan-950/50'}
              `}>
                {inc.resolved ? 'closed' : 'active'}
              </span>
            </div>
          </div>
          <p className="text-xs text-muted mt-1 truncate">
            {STATUS_LABELS[inc.status] || inc.status}
          </p>
          <p className="text-xs text-muted/60 font-mono mt-1">
            #{inc.incident_id}
          </p>
        </button>
      ))}
    </div>
  )
}

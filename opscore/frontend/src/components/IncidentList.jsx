import { SEVERITY, STATUS_LABEL } from '../lib/api'

function timeAgo(ts) {
  const diff = Math.floor(Date.now() / 1000 - ts)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  return `${Math.floor(diff / 3600)}h ago`
}

export default function IncidentList({ incidents, selectedId, onSelect }) {
  if (!incidents?.length) return (
    <div className="flex flex-col items-center justify-center py-8 gap-2 text-text-muted">
      <span className="text-[11px]">No incidents yet</span>
    </div>
  )

  return (
    <div className="space-y-1">
      {incidents.map((inc) => {
        const sev = SEVERITY[inc.severity] || SEVERITY.medium
        const isSelected = selectedId === inc.incident_id
        return (
          <button
            key={inc.incident_id}
            onClick={() => onSelect(inc.incident_id)}
            className={`w-full text-left p-3 rounded-lg border transition-all duration-150 ${
              isSelected
                ? 'bg-blue/[0.08] border-blue/30'
                : 'bg-transparent border-transparent hover:bg-white/[0.03] hover:border-white/[0.06]'
            }`}
          >
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <span className="text-[12px] font-medium text-text/85 leading-snug truncate">{inc.title}</span>
              <span className={`shrink-0 w-1.5 h-1.5 rounded-full mt-1`} style={{ background: sev.dot }} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-text-muted truncate">{STATUS_LABEL[inc.status] || inc.status}</span>
              <span className="mono text-[10px] text-text-muted shrink-0 ml-2">{timeAgo(inc.created_at)}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="mono text-[10px] text-text-muted">#{inc.incident_id}</span>
              {inc.resolved && (
                <span className="text-[10px] text-green/70 border border-green/20 px-1.5 py-0.5 rounded">resolved</span>
              )}
            </div>
          </button>
        )
      })}
    </div>
  )
}

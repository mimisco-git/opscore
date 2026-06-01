import { SEVERITY, STATUS_LABEL } from '../lib/api'

function timeAgo(ts) {
  const d = Math.floor(Date.now() / 1000 - ts)
  if (d < 60) return `${d}s ago`
  if (d < 3600) return `${Math.floor(d/60)}m ago`
  return `${Math.floor(d/3600)}h ago`
}

export default function IncidentList({ incidents, selectedId, onSelect }) {
  if (!incidents?.length) return (
    <div className="flex flex-col items-center justify-center py-8 gap-2">
      <span className="text-xs font-bold tracking-widest" style={{ color:'#3D4557', letterSpacing:'0.1em' }}>NO INCIDENTS</span>
    </div>
  )
  return (
    <div className="space-y-0.5">
      {incidents.map((inc) => {
        const sev = SEVERITY[inc.severity] || SEVERITY.medium
        const isSel = selectedId === inc.incident_id
        return (
          <button key={inc.incident_id} onClick={() => onSelect(inc.incident_id)}
            className="w-full text-left p-3 rounded-lg transition-all duration-150"
            style={{ background: isSel ? 'rgba(79,142,247,0.1)' : 'transparent', border:`1px solid ${isSel ? 'rgba(79,142,247,0.25)' : 'transparent'}` }}
            onMouseOver={e => { if (!isSel) e.currentTarget.style.background='rgba(255,255,255,0.03)' }}
            onMouseOut={e => { if (!isSel) e.currentTarget.style.background='transparent' }}
          >
            <div className="flex items-start justify-between gap-2 mb-1">
              <span className="text-sm font-semibold leading-tight truncate" style={{ color:'#E8EDF5' }}>{inc.title}</span>
              <span className="shrink-0 w-2 h-2 rounded-full mt-1" style={{ background:sev.color }} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium truncate" style={{ color:'#4A5568' }}>{STATUS_LABEL[inc.status] || inc.status}</span>
              <span className="text-2xs font-semibold shrink-0 ml-2" style={{ fontFamily:'"JetBrains Mono",monospace', color:'#3D4557' }}>{timeAgo(inc.created_at)}</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xs font-semibold" style={{ fontFamily:'"JetBrains Mono",monospace', color:'#3D4557' }}>#{inc.incident_id}</span>
              {inc.resolved && <span className="text-2xs font-bold px-1.5 py-0.5 rounded" style={{ color:'#34D399', border:'1px solid rgba(52,211,153,0.25)', letterSpacing:'0.05em' }}>RESOLVED</span>}
            </div>
          </button>
        )
      })}
    </div>
  )
}

import { useEffect, useRef } from 'react'
import { AGENT_META } from '../lib/api'
import { sounds } from '../lib/audio'

function LogEntry({ log, isLatest }) {
  const meta = AGENT_META[log.agent] || AGENT_META.system
  const ts = new Date(log.timestamp * 1000).toLocaleTimeString('en-US', { hour12:false, hour:'2-digit', minute:'2-digit', second:'2-digit' })
  useEffect(() => { if (isLatest) sounds.logEntry() }, [isLatest])

  return (
    <div className="flex gap-3 py-3 border-b animate-fadeup" style={{ borderColor:'rgba(255,255,255,0.04)' }}>
      <span className="shrink-0 mt-0.5 w-14 text-right" style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:'11px', fontWeight:500, color:'#3D4557' }}>{ts}</span>
      <div className="flex flex-col gap-1.5 min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold tracking-wide px-2 py-0.5 rounded-md ${meta.cls}`}
            style={{ fontFamily:'"JetBrains Mono",monospace', letterSpacing:'0.06em' }}>
            {meta.label.toUpperCase()}
          </span>
          {isLatest && <span className="cursor" style={{ color: meta.color, fontSize:'12px' }} />}
        </div>
        <p className="text-sm font-semibold leading-relaxed" style={{ color:'#C8CEDC' }}>{log.message}</p>
        {log.metadata?.analysis && (
          <div className="mt-1.5 rounded-lg border p-3" style={{ background:'rgba(0,0,0,0.35)', borderColor:'rgba(255,255,255,0.06)' }}>
            <pre className="text-xs leading-relaxed whitespace-pre-wrap overflow-x-auto"
              style={{ fontFamily:'"JetBrains Mono",monospace', fontWeight:500, color:'#606B80' }}>
              {log.metadata.analysis}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}

export default function AgentLog({ logs = [], isActive }) {
  const bottomRef = useRef(null)
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }) }, [logs.length])

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-3 border-b shrink-0"
        style={{ borderColor:'rgba(255,255,255,0.07)', background:'rgba(255,255,255,0.02)' }}>
        <div className="flex items-center gap-2.5">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <rect x="1" y="1" width="12" height="12" rx="2" stroke="#7A8499" strokeWidth="1.2"/>
            <path d="M3.5 5h7M3.5 7.5h4.5M3.5 10h5.5" stroke="#7A8499" strokeWidth="1" strokeLinecap="round"/>
          </svg>
          <span className="text-sm font-bold tracking-wide" style={{ color:'#C8CEDC' }}>Band Room Feed</span>
          {isActive && (
            <span className="flex items-center gap-1.5 text-xs font-bold" style={{ color:'#4F8EF7' }}>
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60" style={{ background:'#4F8EF7' }} />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5" style={{ background:'#4F8EF7' }} />
              </span>
              LIVE
            </span>
          )}
        </div>
        <span className="text-xs font-bold" style={{ fontFamily:'"JetBrains Mono",monospace', color:'#3D4557' }}>
          {logs.length} events
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-5 log-scroll">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3" style={{ color:'#3D4557' }}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect x="3" y="3" width="26" height="26" rx="3" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M8 11h16M8 16h10M8 21h13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            <span className="text-xs font-bold tracking-widest" style={{ letterSpacing:'0.1em' }}>AWAITING INCIDENT TRIGGER</span>
          </div>
        ) : (
          logs.map((log, i) => <LogEntry key={i} log={log} isLatest={i === logs.length - 1} />)
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}

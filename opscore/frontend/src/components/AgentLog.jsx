import { useEffect, useRef } from 'react'
import { AGENT_META } from '../lib/api'

function LogEntry({ log, isLatest }) {
  const meta = AGENT_META[log.agent] || AGENT_META.system
  const ts = new Date(log.timestamp * 1000).toLocaleTimeString('en-US', {
    hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit'
  })

  return (
    <div className={`group flex gap-3 py-3 border-b border-white/[0.04] animate-fadeup ${isLatest ? 'bg-blue/[0.02]' : ''}`}>
      <span className="mono text-[11px] text-text-muted pt-0.5 shrink-0 w-16">{ts}</span>
      <div className="flex flex-col gap-1.5 min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium mono ${meta.cls}`}>
            {meta.icon} {meta.label}
          </span>
          {isLatest && <span className="cursor-blink text-[11px] text-blue/60" />}
        </div>
        <p className="text-[12.5px] text-text/80 leading-relaxed">{log.message}</p>
        {log.metadata?.analysis && (
          <div className="mt-1 rounded-lg border border-white/[0.05] bg-black/30 overflow-hidden">
            <pre className="text-[11px] text-text-dim mono p-3 overflow-x-auto whitespace-pre-wrap leading-relaxed">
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
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs.length])

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <span className="text-[13px] font-medium text-text/90">Band Room Feed</span>
          {isActive && (
            <span className="flex items-center gap-1.5 text-[11px] text-blue mono">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue opacity-60"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue"></span>
              </span>
              live
            </span>
          )}
        </div>
        <span className="mono text-[11px] text-text-muted">{logs.length} events</span>
      </div>

      <div className="flex-1 overflow-y-auto px-5">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-text-muted">
            <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-base">◈</div>
            <span className="text-[12px]">Waiting for incident trigger</span>
          </div>
        ) : (
          logs.map((log, i) => (
            <LogEntry key={i} log={log} isLatest={i === logs.length - 1} />
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}

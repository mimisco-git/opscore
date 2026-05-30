import { useEffect, useRef } from 'react'
import { AGENT_ICONS } from '../lib/api'

function AgentBadge({ agent }) {
  const colors = {
    triage: 'text-purple-400 bg-purple-950 border-purple-800',
    diagnosis: 'text-blue-400 bg-blue-950 border-blue-800',
    impact: 'text-yellow-400 bg-yellow-950 border-yellow-800',
    resolution: 'text-accent bg-cyan-950 border-cyan-800',
    escalation: 'text-warn bg-orange-950 border-orange-800',
    post_mortem: 'text-green-400 bg-green-950 border-green-800',
    human: 'text-pink-400 bg-pink-950 border-pink-800',
    system: 'text-muted bg-surface border-border',
  }
  const cls = colors[agent] || colors.system
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs border font-mono font-medium ${cls}`}>
      {AGENT_ICONS[agent] || '⚙️'} {agent}
    </span>
  )
}

function LogEntry({ log, isLatest }) {
  const ts = new Date(log.timestamp * 1000).toLocaleTimeString('en-US', {
    hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit'
  })

  return (
    <div className={`flex gap-3 py-3 border-b border-border/50 animate-slide-in ${isLatest ? 'bg-accent/3' : ''}`}>
      <span className="font-mono text-xs text-muted mt-0.5 whitespace-nowrap">{ts}</span>
      <div className="flex flex-col gap-1.5 min-w-0">
        <AgentBadge agent={log.agent} />
        <p className="text-sm text-text leading-relaxed">{log.message}</p>
        {log.metadata?.analysis && (
          <pre className="text-xs text-muted font-mono bg-bg rounded p-2 mt-1 overflow-x-auto whitespace-pre-wrap border border-border/50">
            {log.metadata.analysis}
          </pre>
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
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-text">Band Room Activity</span>
          {isActive && (
            <span className="flex items-center gap-1.5 text-xs text-accent">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
              </span>
              Live
            </span>
          )}
        </div>
        <span className="text-xs text-muted font-mono">{logs.length} events</span>
      </div>
      <div className="flex-1 overflow-y-auto px-4">
        {logs.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-muted text-sm">
            Waiting for incident...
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

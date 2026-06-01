const STAGES = [
  { key: 'triage',      label: 'Triage',      statuses: ['triaging'],         color: '#8B5CF6' },
  { key: 'diagnosis',   label: 'Diagnosis',   statuses: ['diagnosing'],        color: '#3B82F6' },
  { key: 'impact',      label: 'Impact',      statuses: ['assessing_impact'],  color: '#EAB308' },
  { key: 'resolution',  label: 'Resolution',  statuses: ['resolving'],         color: '#14B8A6' },
  { key: 'escalation',  label: 'Escalation',  statuses: ['escalating','auto_resolving','awaiting_human'], color: '#F97316' },
  { key: 'post_mortem', label: 'Post-Mortem', statuses: ['post_mortem','closed'], color: '#22C55E' },
]

const ORDER = ['triggered','triaging','diagnosing','assessing_impact','resolving','escalating','auto_resolving','awaiting_human','post_mortem','closed']

function stageState(stage, status) {
  if (stage.statuses.includes(status)) return 'active'
  const ci = ORDER.indexOf(status)
  const si = Math.max(...stage.statuses.map(s => ORDER.indexOf(s)))
  return ci > si ? 'done' : 'pending'
}

export default function PipelineView({ incident }) {
  if (!incident) return null
  const { status, band_room_id, agents_recruited = [] } = incident

  return (
    <div className="glass rounded-xl p-5">
      <div className="flex items-center justify-between mb-5">
        <span className="text-[13px] font-medium text-text/90">Agent Pipeline</span>
        <div className="flex items-center gap-4">
          {band_room_id && (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-text-muted">Band room</span>
              <span className="mono text-[11px] text-blue bg-blue/10 px-2 py-0.5 rounded border border-blue/20">{band_room_id}</span>
            </div>
          )}
          {agents_recruited.length > 0 && (
            <span className="text-[11px] text-text-muted">{agents_recruited.length} agents active</span>
          )}
        </div>
      </div>

      {/* Pipeline track */}
      <div className="relative flex items-center justify-between">
        {/* Background line */}
        <div className="absolute top-5 left-5 right-5 h-px bg-white/[0.06]" />

        {/* Progress line */}
        {(() => {
          const doneCount = STAGES.filter(s => stageState(s, status) === 'done').length
          const activeIdx = STAGES.findIndex(s => stageState(s, status) === 'active')
          const pct = doneCount / (STAGES.length - 1) * 100
          return (
            <div
              className="absolute top-5 left-5 h-px transition-all duration-700"
              style={{
                width: `calc(${pct}% - 0px)`,
                background: 'linear-gradient(90deg, #8B5CF6, #3B82F6, #14B8A6)',
                right: 'auto',
              }}
            />
          )
        })()}

        {STAGES.map((stage) => {
          const state = stageState(stage, status)
          const isHuman = stage.key === 'escalation' && status === 'awaiting_human'

          return (
            <div key={stage.key} className="flex flex-col items-center gap-2.5 z-10" style={{ width: '16%' }}>
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-sm transition-all duration-500 border"
                style={{
                  background: state === 'active' ? `${stage.color}22` : state === 'done' ? '#22C55E18' : 'rgba(255,255,255,0.03)',
                  borderColor: state === 'active' ? stage.color : state === 'done' ? '#22C55E' : 'rgba(255,255,255,0.08)',
                  boxShadow: state === 'active' ? `0 0 16px ${stage.color}44` : 'none',
                  transform: state === 'active' ? 'scale(1.1)' : 'scale(1)',
                }}
              >
                {state === 'done' ? (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2.5 7L5.5 10L11.5 4" stroke="#22C55E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : state === 'active' ? (
                  <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: stage.color }} />
                ) : (
                  <div className="w-2 h-2 rounded-full bg-white/10" />
                )}
              </div>

              <div className="text-center">
                <span
                  className="text-[11px] font-medium block"
                  style={{
                    color: state === 'active' ? stage.color : state === 'done' ? '#4ADE80' : '#475569',
                  }}
                >
                  {isHuman ? 'Human Input' : stage.label}
                </span>
                {state === 'active' && (
                  <span className="text-[10px] text-text-muted mono animate-pulse">running</span>
                )}
                {state === 'done' && (
                  <span className="text-[10px] text-green/60 mono">done</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

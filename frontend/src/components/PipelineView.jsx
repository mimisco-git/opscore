import { AGENT_ICONS } from '../lib/api'

const PIPELINE_STAGES = [
  { key: 'triage', label: 'Triage', statuses: ['triaging'] },
  { key: 'diagnosis', label: 'Diagnosis', statuses: ['diagnosing'] },
  { key: 'impact', label: 'Impact', statuses: ['assessing_impact'] },
  { key: 'resolution', label: 'Resolution', statuses: ['resolving'] },
  { key: 'escalation', label: 'Escalation', statuses: ['escalating', 'auto_resolving', 'awaiting_human'] },
  { key: 'post_mortem', label: 'Post-Mortem', statuses: ['post_mortem', 'closed'] },
]

function getStageState(stage, currentStatus, recruitedAgents) {
  if (stage.statuses.includes(currentStatus)) return 'active'
  const statusOrder = ['triggered', 'triaging', 'diagnosing', 'assessing_impact', 'resolving', 'escalating', 'auto_resolving', 'awaiting_human', 'post_mortem', 'closed']
  const currentIdx = statusOrder.indexOf(currentStatus)
  const stageIdx = Math.max(...stage.statuses.map(s => statusOrder.indexOf(s)))
  if (currentIdx > stageIdx) return 'done'
  return 'pending'
}

export default function PipelineView({ incident }) {
  if (!incident) return null
  const { status, severity, agents_recruited = [], requires_human } = incident

  return (
    <div className="bg-panel border border-border rounded-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-text">Agent Pipeline</span>
        {agents_recruited.length > 0 && (
          <span className="text-xs text-muted font-mono">
            {agents_recruited.length} agents recruited via Band
          </span>
        )}
      </div>

      <div className="relative">
        {/* Connector line */}
        <div className="absolute top-6 left-6 right-6 h-px bg-border" />

        <div className="flex justify-between relative">
          {PIPELINE_STAGES.map((stage, i) => {
            const state = getStageState(stage, status, agents_recruited)
            const isHumanPause = stage.key === 'escalation' && status === 'awaiting_human'

            return (
              <div key={stage.key} className="flex flex-col items-center gap-2" style={{ width: '14%' }}>
                <div className={`
                  relative w-12 h-12 rounded-full flex items-center justify-center text-lg
                  border-2 transition-all duration-500 z-10
                  ${state === 'active' ? 'border-accent bg-cyan-950 glow-accent scale-110' : ''}
                  ${state === 'done' ? 'border-success bg-green-950' : ''}
                  ${state === 'pending' ? 'border-border bg-surface' : ''}
                  ${isHumanPause ? 'border-warn bg-orange-950 glow-warn animate-pulse' : ''}
                `}>
                  {state === 'active' && !isHumanPause && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-20"></span>
                  )}
                  <span className={`
                    ${state === 'pending' ? 'opacity-30' : ''}
                    ${state === 'active' ? 'animate-bounce' : ''}
                  `}>
                    {stage.key === 'escalation' && requires_human && status === 'awaiting_human'
                      ? '👤'
                      : AGENT_ICONS[stage.key]}
                  </span>
                </div>
                <span className={`
                  text-xs text-center leading-tight font-mono
                  ${state === 'active' ? 'text-accent' : ''}
                  ${state === 'done' ? 'text-success' : ''}
                  ${state === 'pending' ? 'text-muted' : ''}
                `}>
                  {isHumanPause ? 'Human\nRequired' : stage.label}
                </span>
                {state === 'done' && (
                  <span className="text-success text-xs">✓</span>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Band room indicator */}
      {incident.band_room_id && (
        <div className="mt-4 pt-4 border-t border-border flex items-center gap-2">
          <span className="text-xs text-muted">Band Room:</span>
          <span className="text-xs font-mono text-accent">{incident.band_room_id}</span>
          <span className="ml-auto flex items-center gap-1.5 text-xs text-success">
            <span className="w-1.5 h-1.5 rounded-full bg-success inline-block"></span>
            Active
          </span>
        </div>
      )}
    </div>
  )
}

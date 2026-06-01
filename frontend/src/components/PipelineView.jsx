const STAGES = [
  { key:'triage',      label:'Triage',      statuses:['triaging'],                             color:'#A78BFA' },
  { key:'diagnosis',   label:'Diagnosis',   statuses:['diagnosing'],                           color:'#4F8EF7' },
  { key:'impact',      label:'Impact',      statuses:['assessing_impact'],                     color:'#FBBF24' },
  { key:'resolution',  label:'Resolution',  statuses:['resolving'],                            color:'#2DD4BF' },
  { key:'escalation',  label:'Escalation',  statuses:['escalating','auto_resolving','awaiting_human'], color:'#F87171' },
  { key:'post_mortem', label:'Post-Mortem', statuses:['post_mortem','closed'],                 color:'#34D399' },
]
const ORDER = ['triggered','triaging','diagnosing','assessing_impact','resolving','escalating','auto_resolving','awaiting_human','post_mortem','closed']

function stageState(stage, status) {
  if (stage.statuses.includes(status)) return 'active'
  const ci = ORDER.indexOf(status), si = Math.max(...stage.statuses.map(s => ORDER.indexOf(s)))
  return ci > si ? 'done' : 'pending'
}

const ICONS = {
  triage: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.4"/><path d="M9 6v3.5l2.5 2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>,
  diagnosis: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M2 9h3l2.5-5 2.5 10 2.5-6 1.5 1H16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  impact: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M2 14l4-5 3.5 2.5 4-8 4 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  resolution: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M3 9h12M10 5l5 4-5 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  escalation: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 15V3M4 8l5-5 5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  post_mortem: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="3" y="2" width="12" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><path d="M6 7h6M6 10h6M6 13h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>,
}

export default function PipelineView({ incident }) {
  if (!incident) return null
  const { status, band_room_id, agents_recruited = [] } = incident
  const doneCount = STAGES.filter(s => stageState(s, status) === 'done').length
  const pct = Math.round((doneCount / (STAGES.length - 1)) * 100)

  return (
    <div className="glass-card rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3 border-b"
        style={{ borderColor:'rgba(255,255,255,0.07)', background:'rgba(255,255,255,0.02)' }}>
        <div className="flex items-center gap-2.5">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="2.5" cy="7" r="2" stroke="#7A8499" strokeWidth="1.2"/>
            <path d="M4.5 7h5" stroke="#7A8499" strokeWidth="1.2"/>
            <circle cx="11.5" cy="7" r="2" stroke="#7A8499" strokeWidth="1.2" opacity="0.5"/>
          </svg>
          <span className="text-sm font-bold" style={{ color:'#C8CEDC' }}>Agent Pipeline</span>
        </div>
        <div className="flex items-center gap-5 text-xs font-semibold" style={{ fontFamily:'"JetBrains Mono",monospace' }}>
          {band_room_id && <span style={{ color:'#3D4557' }}>Room: <span style={{ color:'#606B80' }}>{band_room_id}</span></span>}
          <span style={{ color:'#3D4557' }}>{agents_recruited.length} agents active</span>
          <span style={{ color:'#4F8EF7', fontWeight:700 }}>{pct}% complete</span>
        </div>
      </div>

      <div className="px-6 py-5">
        {/* Progress bar */}
        <div className="mb-6 h-1 w-full rounded-full" style={{ background:'rgba(255,255,255,0.05)' }}>
          <div className="h-full rounded-full transition-all duration-700"
            style={{ width:`${pct}%`, background:'linear-gradient(90deg, #A78BFA, #4F8EF7, #FBBF24, #2DD4BF, #34D399)', boxShadow:'0 0 10px rgba(79,142,247,0.5)' }} />
        </div>

        <div className="grid grid-cols-6 gap-3">
          {STAGES.map((stage) => {
            const state = stageState(stage, status)
            const isHuman = stage.key === 'escalation' && status === 'awaiting_human'
            return (
              <div key={stage.key} className="flex flex-col items-center gap-2.5">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-500 relative border"
                  style={{
                    background: state==='active' ? `${stage.color}14` : state==='done' ? 'rgba(52,211,153,0.08)' : 'rgba(255,255,255,0.025)',
                    borderColor: state==='active' ? `${stage.color}60` : state==='done' ? 'rgba(52,211,153,0.35)' : 'rgba(255,255,255,0.07)',
                    boxShadow: state==='active' ? `0 0 20px ${stage.color}35, 0 4px 12px rgba(0,0,0,0.3)` : '0 2px 8px rgba(0,0,0,0.2)',
                    transform: state==='active' ? 'scale(1.1)' : 'scale(1)',
                    color: state==='pending' ? 'rgba(255,255,255,0.12)' : state==='done' ? '#34D399' : stage.color,
                  }}>
                  {state==='active' && <span className="absolute inset-0 rounded-xl border animate-ping opacity-25" style={{ borderColor:stage.color }} />}
                  {state==='done' ? (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M3.5 8l3.5 3.5 6-7" stroke="#34D399" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : ICONS[stage.key]}
                </div>
                <div className="text-center">
                  <span className="block font-bold" style={{
                    fontSize:'11px', letterSpacing:'0.04em',
                    color: state==='active' ? stage.color : state==='done' ? 'rgba(52,211,153,0.7)' : '#3D4557',
                    textShadow: state==='active' ? `0 0 10px ${stage.color}80` : 'none',
                  }}>
                    {isHuman ? 'Human' : stage.label}
                  </span>
                  {state==='active' && <span className="block text-2xs font-semibold animate-pulse mt-0.5" style={{ color:'#4A5568' }}>running</span>}
                  {state==='done'   && <span className="block text-2xs font-semibold mt-0.5" style={{ color:'rgba(52,211,153,0.45)' }}>done</span>}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

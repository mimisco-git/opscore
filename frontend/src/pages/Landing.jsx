import { useState, useEffect, useRef } from 'react'
import { sounds } from '../lib/audio'

const BOOT_LINES = [
  { text: 'BIOS v2.8.1 — OpsCore Systems Inc.',                                    delay: 0,    col: '#3D4557' },
  { text: 'Initializing secure enclave...',                                         delay: 260,  col: '#4A5568' },
  { text: 'Loading [BAND_SDK] [AIML_API] [AGENT_RUNTIME]...',                      delay: 520,  col: '#606B80' },
  { text: 'Mounting encrypted volumes........................ OK',                   delay: 820,  col: '#7A8499' },
  { text: 'Starting multi-agent orchestration layer......... OK',                   delay: 1100, col: '#94A3B8' },
  { text: 'Establishing Band room infrastructure............ CONNECTED',            delay: 1420, col: '#B0BBC9' },
  { text: 'Loading AI/ML API endpoints...................... READY',                 delay: 1740, col: '#C8CEDC' },
  { text: 'Agent registry: [TRIAGE] [DIAGNOSIS] [IMPACT] [RESOLUTION] [ESCALATION] [POST-MORTEM]', delay: 2060, col: '#DCE2EC' },
  { text: 'Threat detection matrix.......................... ACTIVE',               delay: 2380, col: '#E8EDF5' },
  { text: 'Self-healing protocols........................... ENGAGED',              delay: 2660, col: '#F1F3F9' },
  { text: '████████████████████████████████████████ 100%',                          delay: 2940, col: '#4F8EF7' },
  { text: 'ALL SYSTEMS ONLINE — 6 AGENTS STANDING BY',                             delay: 3280, col: '#FFFFFF' },
]

export default function Landing({ onEnter }) {
  const [lines, setLines] = useState([])
  const [ready, setReady] = useState(false)
  const [glitching, setGlitching] = useState(false)
  const initialized = useRef(false)

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    setTimeout(() => sounds.boot(), 300)
    BOOT_LINES.forEach((line, i) => {
      setTimeout(() => {
        setLines(prev => [...prev, line])
        if (i < BOOT_LINES.length - 1) sounds.keystroke()
        if (i === BOOT_LINES.length - 1) setTimeout(() => { setReady(true); sounds.bandConnect() }, 500)
      }, line.delay)
    })
  }, [])

  const handleEnter = () => {
    sounds.glitchCut()
    setGlitching(true)
    setTimeout(() => { setGlitching(false); onEnter() }, 320)
  }

  return (
    <div className={`min-h-screen w-full flex flex-col${glitching ? ' glitch-active' : ''}`}
      className="grid-perspective">

      {/* Ambient glow */}
      <div style={{ position:'fixed', inset:0, pointerEvents:'none',
        background:'radial-gradient(ellipse 70% 50% at 50% -10%, rgba(79,142,247,0.07) 0%, transparent 60%)' }} />

      {/* Subtle grid */}
      <div style={{ position:'fixed', inset:0, pointerEvents:'none',
        backgroundImage:'linear-gradient(rgba(255,255,255,0.018) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.018) 1px, transparent 1px)',
        backgroundSize:'56px 56px', opacity:0.5 }} />

      {/* Top nav bar */}
      <div className="w-full border-b flex items-center justify-between px-8 py-3 z1"
        style={{ borderColor:'rgba(255,255,255,0.06)', background:'rgba(10,10,15,0.95)', backdropFilter:'blur(20px)' }}>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <svg width="20" height="20" viewBox="0 0 72 72" fill="none">
              <polygon points="36,4 68,22 68,50 36,68 4,50 4,22" stroke="rgba(79,142,247,0.5)" strokeWidth="1.5" fill="rgba(79,142,247,0.06)"/>
              <circle cx="36" cy="36" r="13" stroke="#4F8EF7" strokeWidth="1.5" fill="rgba(79,142,247,0.1)"/>
              <path d="M28 36l5 5 11-10" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span style={{ fontSize:'14px', fontWeight:800, letterSpacing:'0.1em', color:'#FFFFFF' }}>OPSCORE</span>
          </div>
          <div className="h-4 w-px" style={{ background:'rgba(255,255,255,0.08)' }} />
          <span style={{ fontSize:'12px', fontWeight:500, color:'#4A5568', letterSpacing:'0.05em' }}>
            Self-Healing Enterprise Operations
          </span>
        </div>
        <div className="flex items-center gap-6" style={{ fontSize:'11px', fontWeight:600, letterSpacing:'0.06em' }}>
          {[['BAND','#34D399'],['AI/ML API','#34D399'],['6 AGENTS','#34D399']].map(([k,c]) => (
            <span key={k} style={{ color:'#3D4557' }}>
              {k}: <span style={{ color:c }}>{k === 'BAND' ? 'CONNECTED' : k === 'AI/ML API' ? 'READY' : 'ONLINE'}</span>
            </span>
          ))}
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60" style={{ background:'#34D399' }} />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5" style={{ background:'#34D399' }} />
            </span>
            <span style={{ color:'#34D399', fontSize:'11px', fontWeight:700 }}>ONLINE</span>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-10 z1">
        <div className="w-full" style={{ maxWidth:'1100px' }}>

          {/* Hero section */}
          <div className="flex items-start gap-12 mb-10">

            {/* Left: Logo + brand */}
            <div className="flex items-center gap-8 flex-1">
              {/* Animated logo */}
              <div className="relative shrink-0">
                <svg width="88" height="88" viewBox="0 0 90 90" fill="none">
                  <polygon points="45,5 83,27 83,63 45,85 7,63 7,27"
                    stroke="rgba(255,255,255,0.08)" strokeWidth="1" fill="rgba(79,142,247,0.04)"/>
                  <polygon points="45,14 72,30 72,60 45,76 18,60 18,30"
                    stroke="rgba(79,142,247,0.15)" strokeWidth="0.5" fill="none"/>
                  <circle cx="45" cy="45" r="19"
                    stroke="#4F8EF7" strokeWidth="1.5" fill="rgba(79,142,247,0.08)"/>
                  <path d="M35 45l6.5 6.5 14-13"
                    stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="45" cy="45" r="34"
                    stroke="rgba(79,142,247,0.12)" strokeWidth="0.5"
                    strokeDasharray="4 9" fill="none">
                    <animateTransform attributeName="transform" type="rotate"
                      from="0 45 45" to="360 45 45" dur="28s" repeatCount="indefinite"/>
                  </circle>
                  <circle cx="45" cy="45" r="26"
                    stroke="rgba(255,255,255,0.05)" strokeWidth="0.5"
                    strokeDasharray="2 6" fill="none">
                    <animateTransform attributeName="transform" type="rotate"
                      from="360 45 45" to="0 45 45" dur="18s" repeatCount="indefinite"/>
                  </circle>
                  {[0,60,120,180,240,300].map((deg, i) => {
                    const r = deg * Math.PI / 180
                    const x = 45 + 34 * Math.cos(r)
                    const y = 45 + 34 * Math.sin(r)
                    return <circle key={i} cx={x} cy={y} r="2"
                      fill={i === 0 ? '#4F8EF7' : 'rgba(255,255,255,0.2)'}/>
                  })}
                </svg>
                <div style={{ position:'absolute', inset:'-24px', borderRadius:'50%',
                  background:'radial-gradient(circle, rgba(79,142,247,0.14) 0%, transparent 65%)', zIndex:-1 }} />
              </div>

              {/* Brand text */}
              <div>
                <h1 style={{ fontSize:'58px', fontWeight:900, letterSpacing:'0.18em',
                  color:'#FFFFFF', lineHeight:1,
                  textShadow:'0 0 50px rgba(79,142,247,0.3)' }}>
                  OPSCORE
                </h1>
                <p style={{ marginTop:'8px', fontSize:'13px', fontWeight:600,
                  letterSpacing:'0.22em', color:'#4A5568', textTransform:'uppercase' }}>
                  Self-Healing Enterprise Operations
                </p>
                <div className="flex items-center gap-3 mt-4">
                  {[
                    { label:'BAND',     color:'#4F8EF7', bg:'rgba(79,142,247,0.1)',  border:'rgba(79,142,247,0.22)' },
                    { label:'AI/ML API',color:'#A78BFA', bg:'rgba(167,139,250,0.1)', border:'rgba(167,139,250,0.22)' },
                    { label:'6 AGENTS', color:'#34D399', bg:'rgba(52,211,153,0.1)',  border:'rgba(52,211,153,0.22)' },
                    { label:'REAL-TIME',color:'#FBBF24', bg:'rgba(251,191,36,0.1)',  border:'rgba(251,191,36,0.22)' },
                  ].map(({ label, color, bg, border }) => (
                    <span key={label} style={{ fontSize:'11px', fontWeight:700, letterSpacing:'0.08em',
                      padding:'4px 10px', borderRadius:'6px', color, background:bg, border:`1px solid ${border}` }}>
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: stat cards */}
            <div className="flex gap-3 shrink-0">
              {[
                { label:'Agents Online', value:'6', color:'#34D399', glow:'rgba(52,211,153,0.2)' },
                { label:'Uptime',        value:'99.9%', color:'#4F8EF7', glow:'rgba(79,142,247,0.2)' },
                { label:'Response',      value:'< 2s',  color:'#FBBF24', glow:'rgba(251,191,36,0.2)' },
              ].map(({ label, value, color, glow }) => (
                <div key={label} className="glass-card rounded-xl px-5 py-4 text-center" style={{ minWidth:'100px', boxShadow:`0 0 20px ${glow}, 0 4px 24px rgba(0,0,0,0.4)` }}>
                  <p style={{ fontSize:'26px', fontWeight:800, color, lineHeight:1,
                    textShadow:`0 0 14px ${color}60` }}>{value}</p>
                  <p style={{ fontSize:'11px', fontWeight:600, color:'#4A5568',
                    letterSpacing:'0.06em', marginTop:'6px' }}>{label.toUpperCase()}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Terminal window */}
          <div className="glass-bright rounded-2xl overflow-hidden scan-effect w-full">
            {/* Title bar */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b"
              style={{ borderColor:'rgba(255,255,255,0.07)', background:'rgba(255,255,255,0.025)' }}>
              <div className="flex items-center gap-2">
                {[['#F87171',0.85],['#FBBF24',0.85],['#34D399',0.85]].map(([c,o],i) => (
                  <div key={i} className="rounded-full" style={{ width:12,height:12,background:c,opacity:o }} />
                ))}
              </div>
              <div className="flex items-center gap-2" style={{ fontFamily:'"JetBrains Mono", monospace' }}>
                <span style={{ fontSize:'12px', fontWeight:600, color:'#4A5568' }}>OPSCORE_BOOT_SEQUENCE</span>
                <span style={{ color:'#2A3050' }}>—</span>
                <span style={{ fontSize:'12px', fontWeight:500, color:'#3D4557' }}>root@opscore:~</span>
              </div>
              <span style={{ fontFamily:'"JetBrains Mono", monospace', fontSize:'11px', fontWeight:500, color:'#2A3050' }}>
                {new Date().toISOString().slice(0,19)}Z
              </span>
            </div>

            {/* Terminal body — 2 column grid */}
            <div className="p-7" style={{ minHeight:'220px', fontFamily:'"JetBrains Mono", monospace' }}>
              <div className="grid grid-cols-2 gap-x-10 gap-y-1.5">
                {lines.map((line, i) => (
                  <div key={i} className="flex items-center gap-3 boot-line"
                    style={{ animationDelay:`${i * 0.01}s` }}>
                    <span style={{ fontSize:'10px', fontWeight:600, color:'#1E2235', width:'18px', textAlign:'right', flexShrink:0 }}>
                      {String(i).padStart(2,'0')}
                    </span>
                    <span style={{ fontSize:'11px', fontWeight:600, color:'#2A3050', flexShrink:0 }}>$</span>
                    <span style={{ fontSize:'13px', fontWeight:i === lines.length - 1 ? 700 : 500,
                      color:line.col, letterSpacing:'0.01em',
                      textShadow: ready && i === lines.length - 1 ? `0 0 20px ${line.col}90` : 'none' }}>
                      {line.text}
                    </span>
                  </div>
                ))}
                {!ready && lines.length > 0 && (
                  <div className="flex items-center gap-3">
                    <span style={{ fontSize:'10px', color:'#1E2235', width:'18px', textAlign:'right' }}>
                      {String(lines.length).padStart(2,'0')}
                    </span>
                    <span style={{ fontSize:'11px', fontWeight:600, color:'#2A3050' }}>$</span>
                    <span className="cursor" style={{ color:'#4F8EF7' }} />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* CTA row */}
          {ready && (
            <div className="flex items-center justify-between mt-8 animate-fadeup">
              <div style={{ fontFamily:'"JetBrains Mono", monospace', fontSize:'11px', fontWeight:600, lineHeight:2 }}>
                <p style={{ color:'#3D4557' }}>SYSTEM STATUS: <span style={{ color:'#34D399' }}>OPERATIONAL</span></p>
                <p style={{ color:'#3D4557' }}>SECURITY: <span style={{ color:'#4F8EF7' }}>CLASSIFIED</span></p>
              </div>

              <div className="flex flex-col items-center gap-3">
                <button onClick={handleEnter}
                  className="btn-primary rounded-xl px-14 py-3.5 transition-all"
                  style={{ fontSize:'14px', fontWeight:800, letterSpacing:'0.12em' }}>
                  ENTER SYSTEM
                </button>
                <p style={{ fontSize:'11px', fontWeight:600, letterSpacing:'0.16em', color:'#2A3050' }}
                  className="animate-shimmer">
                  [ INITIALIZE AGENT NETWORK ]
                </p>
              </div>

              <div style={{ fontFamily:'"JetBrains Mono", monospace', fontSize:'11px', fontWeight:600, lineHeight:2, textAlign:'right' }}>
                <p style={{ color:'#3D4557' }}>BAND: <span style={{ color:'#34D399' }}>CONNECTED</span></p>
                <p style={{ color:'#3D4557' }}>AI/ML API: <span style={{ color:'#34D399' }}>READY</span></p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="w-full border-t flex items-center justify-between px-8 py-2.5 z1"
        style={{ borderColor:'rgba(255,255,255,0.06)', background:'rgba(10,10,15,0.98)' }}>
        <div className="flex items-center gap-6"
          style={{ fontFamily:'"JetBrains Mono", monospace', fontSize:'11px', fontWeight:600, letterSpacing:'0.06em' }}>
          {[['BAND','#34D399','CONNECTED'],['AI/ML API','#34D399','READY'],['AGENTS','#34D399','6 ONLINE'],['ENC','#4F8EF7','AES-256']].map(([k,c,v]) => (
            <span key={k} style={{ color:'#3D4557' }}>{k}: <span style={{ color:c }}>{v}</span></span>
          ))}
        </div>
        <div className="flex items-center gap-2"
          style={{ fontFamily:'"JetBrains Mono", monospace', fontSize:'11px', fontWeight:600, color:'#3D4557', letterSpacing:'0.04em' }}>
          <span className="w-1.5 h-1.5 rounded-full inline-block animate-pulse" style={{ background:'#34D399' }} />
          SECURE CHANNEL ESTABLISHED // OPSCORE SYS v1.0.0
        </div>
      </div>
    </div>
  )
}

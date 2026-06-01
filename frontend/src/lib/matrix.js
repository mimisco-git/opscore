// Matrix rain background effect
export function startMatrix() {
  const canvas = document.getElementById('matrix-canvas')
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()アイウエオカキクケコサシスセソタチツテトナニヌネノ'
  let cols, drops

  function resize() {
    canvas.width  = window.innerWidth
    canvas.height = window.innerHeight
    cols  = Math.floor(canvas.width / 14)
    drops = Array(cols).fill(1)
  }
  resize()
  window.addEventListener('resize', resize)

  function draw() {
    ctx.fillStyle = 'rgba(2,4,8,0.05)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.font = '12px "JetBrains Mono", monospace'

    for (let i = 0; i < drops.length; i++) {
      const char = chars[Math.floor(Math.random() * chars.length)]
      const bright = Math.random() > 0.95
      ctx.fillStyle = bright ? '#AFFFBF' : (Math.random() > 0.7 ? '#00FF41' : '#0D3B1A')
      ctx.fillText(char, i * 14, drops[i] * 14)
      if (drops[i] * 14 > canvas.height && Math.random() > 0.975) drops[i] = 0
      drops[i]++
    }
  }

  const interval = setInterval(draw, 50)
  return () => { clearInterval(interval); window.removeEventListener('resize', resize) }
}

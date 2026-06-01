/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        base:    '#060810',
        surface: '#0A0E1A',
        panel:   '#0D1220',
        card:    '#111827',
        border:  'rgba(255,255,255,0.07)',
        'border-strong': 'rgba(255,255,255,0.12)',
        text:    '#CBD5E1',
        'text-muted': '#475569',
        'text-dim':   '#64748B',
        blue:    '#3B82F6',
        'blue-dim': '#1D4ED8',
        red:     '#EF4444',
        amber:   '#F59E0B',
        green:   '#22C55E',
        teal:    '#14B8A6',
        purple:  '#8B5CF6',
      },
      borderRadius: {
        DEFAULT: '6px',
        lg: '10px',
        xl: '14px',
      },
      animation: {
        'fadeup': 'fadeUp 0.35s ease-out both',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

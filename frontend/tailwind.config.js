/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        base:    '#0A0A0F',
        surface: '#0F0F18',
        panel:   '#13131E',
        card:    '#18182A',
        border:  'rgba(255,255,255,0.07)',
        'border-bright': 'rgba(255,255,255,0.14)',
        // Brand blue
        blue: {
          DEFAULT: '#4F8EF7',
          bright:  '#6FA8FF',
          dim:     '#2B5EBE',
          muted:   'rgba(79,142,247,0.12)',
        },
        // Text scale
        t1: '#FFFFFF',
        t2: '#F1F3F9',
        t3: '#C8CEDC',
        t4: '#7A8499',
        t5: '#3D4557',
        // Status
        green:  '#34D399',
        red:    '#F87171',
        amber:  '#FBBF24',
        purple: '#A78BFA',
        teal:   '#2DD4BF',
        pink:   '#F472B6',
      },
      borderRadius: {
        DEFAULT: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '20px',
      },
      fontSize: {
        '2xs': ['10px', { lineHeight: '14px', letterSpacing: '0.05em' }],
        xs:    ['12px', { lineHeight: '16px' }],
        sm:    ['13px', { lineHeight: '20px' }],
        base:  ['14px', { lineHeight: '22px' }],
        md:    ['15px', { lineHeight: '24px' }],
        lg:    ['17px', { lineHeight: '26px' }],
        xl:    ['20px', { lineHeight: '28px' }],
        '2xl': ['24px', { lineHeight: '32px' }],
        '3xl': ['30px', { lineHeight: '38px' }],
        '4xl': ['36px', { lineHeight: '44px' }],
        '5xl': ['48px', { lineHeight: '56px' }],
      },
    },
  },
  plugins: [],
}

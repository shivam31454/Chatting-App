/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        midnight: {
          bg: '#070B14',
          secondary: '#0B1220',
          sidebar: '#0A1020',
          elevated: '#101B2D',
          card: '#111D30',
          blue: '#3B82F6',
          accent: '#2563EB',
          cyan: '#22D3EE',
          text: '#F1F5F9',
          sub: '#94A3B8',
          muted: '#64748B',
        },
      },
      boxShadow: {
        'blue-glow': '0 0 24px rgba(59, 130, 246, 0.18)',
        'blue-send': '0 0 18px rgba(59, 130, 246, 0.35)',
      },
    },
  },
}

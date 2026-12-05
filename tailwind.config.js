/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        kavach: {
          bg: 'var(--bg-primary)',
          secondary: 'var(--bg-secondary)',
          card: 'var(--bg-card)',
          gold: '#E9B949',
          teal: '#55D6BE',
          danger: '#FF5C67',
          text: 'var(--text-primary)',
          muted: 'var(--text-secondary)',
          border: 'var(--border-subtle)',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 28px -6px rgba(233, 185, 73, 0.25)',
        'glow-teal': '0 0 28px -6px rgba(85, 214, 190, 0.25)',
        'glow-danger': '0 0 32px -4px rgba(255, 92, 103, 0.35)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        scan: 'scanLine 2.2s ease-in-out infinite',
      },
      keyframes: {
        scanLine: {
          '0%, 100%': { transform: 'translateY(0%)', opacity: '0.2' },
          '50%': { transform: 'translateY(100%)', opacity: '0.9' },
        },
      },
    },
  },
  plugins: [],
};

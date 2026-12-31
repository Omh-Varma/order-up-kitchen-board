/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        steel: {
          950: '#121417',
          900: '#1C1F22',
          800: '#262A2E',
          700: '#33383D',
          600: '#454B52',
          500: '#5C636B',
          400: '#7d858e',
          300: '#a3aab2',
          200: '#c9cfd5',
          100: '#e4e8ec',
          50: '#f4f6f8',
        },
        newsprint: {
          DEFAULT: '#FFFDF7',
          dim: '#F7F3E8',
          edge: '#E8E2D2',
        },
        urgent: {
          DEFAULT: '#C0392B',
          dark: '#922B21',
          light: '#FDEDEB',
        },
        high: {
          DEFAULT: '#D97706',
          light: '#FEF3E2',
        },
        normal: {
          DEFAULT: '#0F766E',
          light: '#E6F4F3',
        },
        low: {
          DEFAULT: '#6B7231',
          light: '#F3F4E7',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"SFMono-Regular"', 'Menlo', 'Consolas', 'monospace'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        stamp: ['"Archivo Black"', '"Inter"', 'sans-serif'],
      },
      boxShadow: {
        ticket: '0 1px 2px rgba(28,31,34,0.08), 0 4px 12px rgba(28,31,34,0.10)',
        lift: '0 2px 4px rgba(28,31,34,0.10), 0 12px 28px rgba(28,31,34,0.18)',
        drag: '0 8px 16px rgba(28,31,34,0.22), 0 20px 44px rgba(28,31,34,0.28)',
        rail: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 1px 3px rgba(0,0,0,0.35)',
      },
      keyframes: {
        pulseDot: {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 0 0 rgba(74, 222, 128, 0.55)' },
          '50%': { opacity: '0.75', boxShadow: '0 0 0 7px rgba(74, 222, 128, 0)' },
        },
        slideInRight: {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        toastIn: {
          from: { opacity: '0', transform: 'translateY(14px) scale(0.97)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        stampIn: {
          '0%': { opacity: '0', transform: 'scale(1.7) rotate(-14deg)' },
          '60%': { opacity: '1', transform: 'scale(0.94) rotate(-6deg)' },
          '100%': { opacity: '1', transform: 'scale(1) rotate(-6deg)' },
        },
        skeleton: {
          '0%': { backgroundPosition: '-300px 0' },
          '100%': { backgroundPosition: '300px 0' },
        },
      },
      animation: {
        'pulse-dot': 'pulseDot 1.8s ease-in-out infinite',
        'slide-in-right': 'slideInRight 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
        'fade-in': 'fadeIn 0.2s ease-out',
        'toast-in': 'toastIn 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
        'stamp-in': 'stampIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both',
        skeleton: 'skeleton 1.4s linear infinite',
      },
    },
  },
  plugins: [],
};

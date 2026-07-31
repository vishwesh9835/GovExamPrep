/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary:  { DEFAULT: '#4F46E5', light: '#818CF8', dark: '#3730A3', 50: '#EEF2FF', 100: '#E0E7FF' },
        accent:   { DEFAULT: '#0EA5E9', light: '#38BDF8' },
        success:  { DEFAULT: '#10B981', light: '#A7F3D0' },
        warning:  { DEFAULT: '#F59E0B', light: '#FDE68A' },
        danger:   { DEFAULT: '#EF4444', light: '#FCA5A5' },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      boxShadow: {
        card:  '0 1px 3px 0 rgb(0 0 0 / 0.07), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
        'card-hover': '0 10px 25px -5px rgb(79 70 229 / 0.12), 0 4px 6px -2px rgb(79 70 229 / 0.06)',
        glow: '0 0 20px rgb(79 70 229 / 0.25)',
      },
      animation: {
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in':  'fadeIn 0.2s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
      },
      keyframes: {
        slideUp: { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
          800: '#5B21B6',
          900: '#4C1D95',
          950: '#2E1065',
        },
        accent: {
          400: '#E879F9',
          500: '#D946EF',
          600: '#C026D3',
        },
        surface: {
          DEFAULT: '#F8F7FF',
          card: '#FFFFFF',
          border: '#EDE9FE',
        },
        sidebar: {
          from: '#1E0B3B',
          to: '#2E1065',
        },
        status: {
          lost: '#F43F5E',
          found: '#10B981',
          open: '#F59E0B',
          claimed: '#0EA5E9',
          recovered: '#10B981',
        },
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #7C3AED 0%, #A855F7 50%, #D946EF 100%)',
        'brand-gradient-soft':
          'linear-gradient(135deg, rgba(124,58,237,0.12) 0%, rgba(168,85,247,0.10) 50%, rgba(217,70,239,0.12) 100%)',
        'sidebar-gradient': 'linear-gradient(180deg, #1E0B3B 0%, #2E1065 100%)',
        'hero-glow':
          'radial-gradient(circle at 20% 20%, rgba(168,85,247,0.25), transparent 45%), radial-gradient(circle at 80% 0%, rgba(217,70,239,0.20), transparent 40%)',
      },
      boxShadow: {
        card: '0 10px 30px -10px rgba(124, 58, 237, 0.25)',
        'card-hover': '0 20px 40px -12px rgba(124, 58, 237, 0.35)',
        soft: '0 4px 14px -4px rgba(124, 58, 237, 0.18)',
        glow: '0 8px 24px -6px rgba(168, 85, 247, 0.55)',
        'glow-lg': '0 14px 40px -8px rgba(217, 70, 239, 0.55)',
        'focus-ring': '0 0 0 4px rgba(139, 92, 246, 0.18)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      maxWidth: {
        container: '80rem',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in': {
          from: { transform: 'translateX(-100%)' },
          to: { transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'gradient-x': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out both',
        'slide-up': 'slide-up 0.4s ease-out both',
        'scale-in': 'scale-in 0.2s ease-out both',
        'slide-in': 'slide-in 0.25s ease-out both',
        float: 'float 6s ease-in-out infinite',
        'gradient-x': 'gradient-x 6s ease infinite',
      },
    },
  },
  plugins: [],
};

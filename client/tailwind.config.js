/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F7F4ED',
        paper: '#FBF9F4',
        ink: {
          DEFAULT: '#191712',
          soft: '#4A453B',
        },
        muted: '#776F62',
        line: '#E5DFD3',
        sand: '#EFE7D8',
        brand: {
          50: '#F0F7F3',
          100: '#DDEFE5',
          200: '#BEE0CE',
          300: '#92CAB1',
          400: '#61AD90',
          500: '#3D9074',
          600: '#2B745C',
          700: '#245D4B',
          800: '#1F4B3E',
          900: '#1A3E34',
          950: '#0D221C',
        },
        accent: {
          DEFAULT: '#D96B3B',
          soft: '#F7E5D9',
          dark: '#B84F24',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(25, 23, 18, 0.04), 0 8px 24px -12px rgba(25, 23, 18, 0.12)',
        lift: '0 2px 4px rgba(25, 23, 18, 0.04), 0 20px 40px -18px rgba(25, 23, 18, 0.22)',
        inset: 'inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.35s ease-out both',
      },
    },
  },
  plugins: [],
};

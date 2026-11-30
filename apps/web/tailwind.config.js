/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sand: { 50: '#fdfaf6', 100: '#f8f0e4', 200: '#efdec4', 300: '#dfc39b', 400: '#cda56f', 500: '#b98750', 600: '#a36d3e', 700: '#875435', 800: '#714733', 900: '#5e3c2e' },
        clay: { 50: '#fbf6f3', 100: '#f5e8e1', 200: '#e9d0c2', 300: '#d8ad97', 400: '#c48769', 500: '#ac654b', 600: '#8b4d39', 700: '#713e31', 800: '#5d352c', 900: '#4d2e27' },
        ink: '#29231f'
      },
      fontFamily: { sans: ['Tajawal', 'Cairo', 'sans-serif'], display: ['Cairo', 'Tajawal', 'sans-serif'] },
      boxShadow: { soft: '0 12px 40px rgba(74, 45, 35, .10)', card: '0 8px 24px rgba(74, 45, 35, .08)' },
      borderRadius: { '4xl': '2rem' },
      keyframes: { float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } }, fadeUp: { from: { opacity: '0', transform: 'translateY(14px)' }, to: { opacity: '1', transform: 'translateY(0)' } } },
      animation: { float: 'float 4s ease-in-out infinite', fadeUp: 'fadeUp .5s ease-out both' }
    }
  },
  plugins: []
};

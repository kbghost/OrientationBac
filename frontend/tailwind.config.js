/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      colors: {
        // "royal" reste le nom de la palette "chrome" de l'UI (boutons,
        // navbar, fonds) pour limiter les changements de classes dans tout
        // le code — mais ses valeurs sont désormais le VERT du drapeau
        // béninois plutôt qu'un bleu. Cf. README > Charte graphique.
        royal: {
          50: '#eafaf1', 100: '#c9f0da', 200: '#96e0b8', 300: '#5cc98f',
          400: '#2fae6d', 500: '#128a4e', 600: '#0a6b3d', 700: '#085c33',
          800: '#064b2a', 900: '#042b18',
        },
        benin: {
          green: '#0a6b3d',
          greenLight: '#128a4e',
          greenDark: '#064b2a',
          gold: '#fcd116',
          goldDark: '#d1a800',
          red: '#e8112d',
          redDark: '#b50d22',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(252,209,22,0.35), 0 8px 30px -8px rgba(4,43,24,0.45)',
        'glow-red': '0 0 0 1px rgba(232,17,45,0.3), 0 8px 30px -8px rgba(4,43,24,0.45)',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-12px)' } },
        'pulse-ring': { '0%': { transform: 'scale(0.9)', opacity: 1 }, '100%': { transform: 'scale(1.6)', opacity: 0 } },
        shimmer: { '0%': { backgroundPosition: '-500px 0' }, '100%': { backgroundPosition: '500px 0' } },
      },
      animation: {
        float: 'float 5s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 1.6s cubic-bezier(0.4,0,0.6,1) infinite',
        shimmer: 'shimmer 1.8s linear infinite',
      },
      backgroundImage: {
        'grid-pattern': "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.08) 1px, transparent 0)",
      },
    },
  },
  plugins: [],
}

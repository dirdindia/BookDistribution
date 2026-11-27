/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        saffron: {
          50: '#fff8f1',
          100: '#feeedc',
          200: '#fcd9b6',
          300: '#f9bc84',
          400: '#f5934e',
          500: '#ee6c23',
          600: '#df5218',
          700: '#b93c16',
          800: '#943119',
          900: '#782b18',
          950: '#41130a',
        },
        gold: {
          50: '#fdfbf2',
          100: '#f9f4dc',
          200: '#f3e6b7',
          300: '#ebd288',
          400: '#dfb75a',
          500: '#caa13b',
          600: '#ad802f',
          700: '#8b6028',
          800: '#724e26',
          900: '#604124',
          950: '#372210',
        },
        navy: {
          800: '#131b2e',
          850: '#0f172a',
          900: '#0a0f1d',
          950: '#060a14',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        serif: ['Cinzel', 'Playfair Display', 'serif'],
      },
      backgroundImage: {
        'vedic-gradient': 'radial-gradient(ellipse at top, #1e293b, #0f172a, #070b14)',
        'saffron-glow': 'radial-gradient(circle at center, rgba(238, 108, 35, 0.15) 0%, transparent 70%)',
      }
    },
  },
  plugins: [],
}

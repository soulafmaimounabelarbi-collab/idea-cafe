/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        cairo: ['Cairo', 'sans-serif'],
      },
      colors: {
        brand: {
          50:  '#faf6f0',
          100: '#f3e9dc',
          200: '#e7d1b8',
          300: '#d5b088',
          400: '#c38f58',
          500: '#8e5e38', // Coffee brown (from cup logo)
          600: '#704523',
          700: '#533216',
          800: '#3f230c', // Dark chocolate brown
          900: '#261304',
        },
      },
      animation: {
        'fade-up':  'fadeUp 0.4s ease both',
        'scale-in': 'scaleIn 0.3s ease both',
      },
      keyframes: {
        fadeUp:  { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        scaleIn: { from: { opacity: 0, transform: 'scale(0.96)' },      to: { opacity: 1, transform: 'scale(1)' } },
      },
    },
  },
  plugins: [],
}

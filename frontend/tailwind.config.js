/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0D1B3E',
          light: '#16284F',
          dark: '#081226'
        },
        emergency: {
          DEFAULT: '#E0352B',
          dark: '#B82A22'
        },
        amber: {
          DEFAULT: '#F5A623'
        },
        safe: {
          DEFAULT: '#2E9E5B'
        }
      },
      fontFamily: {
        display: ['"Barlow Condensed"', 'sans-serif'],
        sans: ['Inter', 'sans-serif']
      }
    }
  },
  plugins: []
}

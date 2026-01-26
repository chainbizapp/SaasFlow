/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#e8f4fc',
          100: '#c5e3f7',
          200: '#9ed1f2',
          300: '#77beec',
          400: '#5aaee7',
          500: '#3d9ee2',
          600: '#1e73be',  // Main brand blue
          700: '#1565a8',
          800: '#0c5692',
          900: '#03477c',
          950: '#02375f',
        },
        secondary: {
          50: '#e6eef5',
          100: '#c0d5e6',
          200: '#96b9d5',
          300: '#6c9dc4',
          400: '#4d88b7',
          500: '#2d73ab',
          600: '#1a5a8c',
          700: '#0d3d6e',  // Main brand dark blue
          800: '#082f56',
          900: '#03213f',
          950: '#01152a',
        },
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/renderer/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'temp-low': '#4ade80',
        'temp-medium': '#fbbf24',
        'temp-high': '#f87171',
        'temp-critical': '#dc2626',
      },
    },
  },
  plugins: [],
  darkMode: 'class',
}

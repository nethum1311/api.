/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brandRed: '#dc2626',
        darkBg: '#050505',
        cardBg: '#0f0f11',
      }
    },
  },
  plugins: [],
}

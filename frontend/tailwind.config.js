/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "primary": "#19D3C5",
        "primary-dark": "#13a899",
        "vibrant-blue": "#0071CE",
        "deep-blue": "#111C4E",
        "background-light": "#f6f8f8",
        "background-dark": "#112120",
        "surface-light": "#ffffff",
        "surface-dark": "#1a2c2a",
      },
      fontFamily: {
        "display": ["Poppins", "sans-serif"],
        "body": ["Poppins", "sans-serif"],
      },
    },
  },
  plugins: [],
}
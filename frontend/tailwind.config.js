/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        blush: {
          50: "#fff7fb",
          100: "#ffe8f1",
          200: "#ffd1e2",
          300: "#f8abc6"
        }
      }
    }
  },
  plugins: []
};

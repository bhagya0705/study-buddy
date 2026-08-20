/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#1A1816",
        surface: "#232019",
        "surface-alt": "#2E2A24",
        ink: "#F1EAE0",
        "ink-muted": "#9C9284",
        border: "#3A342C",
        rust: "#D97B4F",
        sage: "#7FB88A",
        amber: "#E0B15C",
      },
      fontFamily: {
        heading: ["Crimson Pro", "serif"],
        body: ["Atkinson Hyperlegible", "sans-serif"],
      },
    },
  },
  plugins: [],
};
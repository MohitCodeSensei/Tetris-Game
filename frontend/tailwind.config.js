/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'tetris-bg': '#18181b', // zinc-900
        'tetris-border': '#3f3f46', // zinc-700
      },
      boxShadow: {
        'neon-cyan': '0 0 15px rgba(34,211,238,0.8)',
        'neon-yellow': '0 0 15px rgba(250,204,21,0.8)',
        'neon-purple': '0 0 15px rgba(168,85,247,0.8)',
        'neon-green': '0 0 15px rgba(34,197,94,0.8)',
        'neon-red': '0 0 15px rgba(239,68,68,0.8)',
        'neon-orange': '0 0 15px rgba(249,115,22,0.8)',
        'neon-blue': '0 0 15px rgba(59,130,246,0.8)',
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: '#14161B',
        surface: {
          DEFAULT: '#1B1E25',
          2: '#232733',
          3: '#2B3040',
        },
        border: {
          DEFAULT: '#2F3544',
          strong: '#3E465A',
        },
        text: {
          DEFAULT: '#E8EAEE',
          muted: '#9AA3B2',
          faint: '#6B7385',
        },
        accent: {
          amber: '#F2A93B',
          sky: '#5AA9FF',
          teal: '#2EC4B6',
          green: '#6FCF6A',
          coral: '#FF6B5B',
          orchid: '#B58CFF',
          rose: '#F472A8',
          slate: '#8EA0C0',
          yellow: '#E6D26A',
        }
      },
      borderRadius: {
        card: '8px',
        panel: '10px',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        subtle: '0 1px 2px rgba(0, 0, 0, 0.4)',
      }
    },
  },
  plugins: [],
}

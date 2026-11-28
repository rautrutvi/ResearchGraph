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
        blue: {
          lane: '#1D3F8F',
          card: '#2B54B5',
          'card-hover': '#335FC3',
          inner: '#3B6BD0',
          'muted-text': '#D3E0FF',
          border: '#4A7BE0',
        },
        purple: {
          lane: '#43207F',
          card: '#5B2DA8',
          'card-hover': '#6737B8',
          inner: '#7340C8',
          'muted-text': '#E4D9FF',
          border: '#8554DB',
        },
        orange: {
          lane: '#6E2E08',
          card: '#8F4210',
          'card-hover': '#A44E12',
          inner: '#B85A14',
          'muted-text': '#FFE3CC',
          border: '#D06E22',
        },
        green: {
          lane: '#0B4F3A',
          card: '#11694D',
          'card-hover': '#187A5A',
          inner: '#1F8A66',
          'muted-text': '#D2F5E6',
          border: '#2FA27B',
        },
        action: {
          amber: '#F2A93B',
          'amber-text': '#14161B',
          success: '#2FBF71',
          'success-text': '#14161B',
          danger: '#E5484D',
          'danger-text': '#FFFFFF',
        }
      },
      borderRadius: {
        card: '10px',
        panel: '12px',
        inner: '8px',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        solid: '0 1px 2px #00000066',
      }
    },
  },
  plugins: [],
}

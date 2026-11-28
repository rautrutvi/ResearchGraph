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
          lane: '#17316F',
          card: '#2A55B8',
          'card-hover': '#3D68C8',
          inner: '#5C8DE8',
          'inner-text': '#0B1B3F',
          muted: '#D3E0FF',
        },
        purple: {
          lane: '#371868',
          card: '#5B2DA8',
          'card-hover': '#7B52C0',
          inner: '#A98BEA',
          'inner-text': '#1E0B44',
          muted: '#E4D9FF',
        },
        orange: {
          lane: '#5A2606',
          card: '#9A4812',
          'card-hover': '#BA6B34',
          inner: '#F0A868',
          'inner-text': '#3A1700',
          muted: '#FFE3CC',
        },
        green: {
          lane: '#093D2D',
          card: '#12704F',
          'card-hover': '#3E9874',
          inner: '#7FD9AE',
          'inner-text': '#052A1D',
          muted: '#D2F5E6',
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
        lane: '14px',
        card: '12px',
        inner: '10px',
        chip: '6px',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        none: 'none',
      }
    },
  },
  plugins: [],
}

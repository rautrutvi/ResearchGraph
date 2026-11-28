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
          lane: '#2563EB',
          card: '#3B82F6',
          'card-hover': '#60A5FA',
          inner: '#BFDBFE',
          'inner-text': '#0B1B3F',
          muted: '#E0E7FF',
        },
        purple: {
          lane: '#7C3AED',
          card: '#8B5CF6',
          'card-hover': '#A855F7',
          inner: '#E9D5FF',
          'inner-text': '#2E1065',
          muted: '#EDE9FE',
        },
        orange: {
          lane: '#EA580C',
          card: '#F97316',
          'card-hover': '#FB923C',
          inner: '#FED7AA',
          'inner-text': '#7C2D12',
          muted: '#FFEDD5',
        },
        green: {
          lane: '#059669',
          card: '#10B981',
          'card-hover': '#34D399',
          inner: '#A7F3D0',
          'inner-text': '#064E3B',
          muted: '#D1FAE5',
        },
        action: {
          amber: '#F2A93B',
          'amber-text': '#14161B',
          success: '#22C55E',
          'success-text': '#14161B',
          danger: '#EF4444',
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

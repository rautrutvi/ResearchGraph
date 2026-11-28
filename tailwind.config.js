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
          card: '#DBEAFE',
          'card-hover': '#BFDBFE',
          inner: '#EFF6FF',
          'inner-text': '#1E3A8A',
          muted: '#3B82F6',
        },
        purple: {
          lane: '#7C3AED',
          card: '#EDE9FE',
          'card-hover': '#DDD6FE',
          inner: '#F5F3FF',
          'inner-text': '#4C1D95',
          muted: '#8B5CF6',
        },
        orange: {
          lane: '#EA580C',
          card: '#FFEDD5',
          'card-hover': '#FED7AA',
          inner: '#FFF7ED',
          'inner-text': '#7C2D12',
          muted: '#F97316',
        },
        green: {
          lane: '#059669',
          card: '#D1FAE5',
          'card-hover': '#A7F3D0',
          inner: '#ECFDF5',
          'inner-text': '#064E3B',
          muted: '#10B981',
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

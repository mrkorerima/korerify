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
        spotify: {
          base: '#121212',
          darker: '#000000',
          surface: '#181818',
          'surface-hover': '#282828',
          card: '#1e1e1e',
          'card-hover': '#2a2a2a',
          active: '#333333',
          border: '#282828',
          divider: 'rgba(255, 255, 255, 0.08)',
          green: '#1db954',
          'green-light': '#1ed760',
          'green-dark': '#169c46',
          text: '#ffffff',
          subtext: '#b3b3b3',
          muted: '#6a6a6a',
          highlight: '#2a2a2a'
        }
      },
      fontFamily: {
        sans: ['CircularStd', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'equalizer': 'equalize 1.2s ease-in-out infinite alternate',
      },
      keyframes: {
        equalize: {
          '0%': { height: '20%' },
          '100%': { height: '100%' },
        }
      }
    },
  },
  plugins: [],
}

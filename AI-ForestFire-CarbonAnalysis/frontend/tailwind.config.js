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
        forest: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#166534', // Primary Forest Green
          700: '#15803d',
          800: '#166534',
          900: '#14532d', // Dark Green
          950: '#052e16',
        },
        emerald: {
          400: '#34d399',
          500: '#10b981', // Emerald
          600: '#059669',
        },
        fire: {
          500: '#f97316', // Orange Warning
          600: '#ea580c',
          700: '#dc2626', // Red Alert
          800: '#991b1b',
        },
        slate: {
          925: '#0b1329',
          950: '#060d1b',
        }
      },
      borderRadius: {
        '2xl': '20px',
        '3xl': '24px',
        '4xl': '32px',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.08)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glow-emerald': '0 0 20px -3px rgba(16, 185, 129, 0.4)',
        'glow-fire': '0 0 25px -2px rgba(239, 68, 68, 0.45)',
        'soft-lg': '0 10px 30px -5px rgba(0, 0, 0, 0.05), 0 4px 12px -2px rgba(0, 0, 0, 0.025)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 4s ease-in-out infinite',
        'fire-glow': 'fireGlow 2s ease-in-out infinite alternate',
        'radar-spin': 'spin 4s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fireGlow: {
          '0%': { boxShadow: '0 0 15px rgba(249, 115, 22, 0.4)' },
          '100%': { boxShadow: '0 0 30px rgba(220, 38, 38, 0.8)' },
        }
      }
    },
  },
  plugins: [],
}

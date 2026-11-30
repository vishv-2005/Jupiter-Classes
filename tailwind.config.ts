import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Override Tailwind 'orange' to Jupiter Classes Gold palette
        // This remaps every existing 'orange-500', 'orange-600' etc. to gold
        orange: {
          50:  '#faf7f0',
          100: '#f0e8d4',
          200: '#e2d0a8',
          300: '#d4b87d',
          400: '#c9a96e',
          500: '#b8924e',  // Main gold accent
          600: '#9a7639',
          700: '#7d5e2e',
          800: '#654a25',
          900: '#503b1e',
          950: '#2c2010',
        },
        // Override Tailwind 'indigo' to Jupiter Classes Deep Navy
        indigo: {
          50:  '#eef2f7',
          100: '#d5dde9',
          200: '#adbcd4',
          300: '#849abf',
          400: '#5c79aa',
          500: '#3a5a8c',
          600: '#2d4a72',
          700: '#233a59',
          800: '#1a2b44',
          900: '#111c30',
          950: '#0a1120',
        },
        jupiter: {
          // Royal Navy & Gold brand tokens (matching official JC logo)
          primary: '#1B2A4A',
          'primary-light': '#243760',
          'primary-dark': '#0A1120',
          accent: '#C9A96E',
          'accent-light': '#D4B87D',
          'accent-dark': '#9A7639',
          navy: '#1B2A4A',
          'navy-light': '#243760',
          'navy-dark': '#0A1120',
          gold: '#C9A96E',
          'gold-light': '#D4B87D',
          'gold-dark': '#9A7639',
          // Preserved semantics
          success: '#10B981',
          warning: '#D97706',
          danger: '#EF4444',
          'bg-light': '#F8FAFC',
          'bg-dark': '#0F172A',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto',
          '"Helvetica Neue"', 'Arial', '"Noto Sans"', 'sans-serif',
          '"Apple Color Emoji"', '"Segoe UI Emoji"', '"Segoe UI Symbol"',
        ],
        serif: ['"Georgia"', '"Cambria"', '"Times New Roman"', 'serif'],
      },
      screens: {
        'xs': '375px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
      },
      minHeight: {
        'touch': '48px',
      },
      minWidth: {
        'touch': '48px',
      },
      borderRadius: {
        'jupiter': '12px',
      },
      boxShadow: {
        'jupiter': '0 4px 14px 0 rgba(27, 42, 74, 0.10)',
        'jupiter-lg': '0 10px 25px -3px rgba(27, 42, 74, 0.15)',
        'gold-glow': '0 4px 20px -2px rgba(201, 169, 110, 0.30)',
      },
    },
  },
  plugins: [],
}

export default config

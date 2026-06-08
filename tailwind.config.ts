import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#002B5B',
          foreground: '#FFFFFF',
          container: '#002B5B',
        },
        secondary: {
          DEFAULT: '#36454F',
          foreground: '#FFFFFF',
          container: '#d2e2ee',
        },
        accent: {
          DEFAULT: '#F97316',
          foreground: '#FFFFFF',
        },
        background: '#F8FAFC',
        foreground: '#191c1e',
        surface: {
          DEFAULT: '#F8FAFC',
          container: '#eceef0',
          'container-low': '#f2f4f6',
          'container-high': '#e6e8ea',
        },
        border: '#c4c6d0',
        input: '#c4c6d0',
        ring: '#002B5B',
        destructive: {
          DEFAULT: '#ba1a1a',
          foreground: '#FFFFFF',
        },
        muted: {
          DEFAULT: '#f2f4f6',
          foreground: '#55656f',
        },
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#191c1e',
        },
        popover: {
          DEFAULT: '#FFFFFF',
          foreground: '#191c1e',
        },
        // Stock alert colors
        'stock-ok': '#22c55e',
        'stock-low': '#f59e0b',
        'stock-critical': '#ef4444',
      },
      fontFamily: {
        sans: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        lg: '0.5rem',
        md: '0.375rem',
        sm: '0.25rem',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config

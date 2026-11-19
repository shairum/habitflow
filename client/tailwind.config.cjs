/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e8f5e9',
          100: '#c8e6c9',
          200: '#a5d6a7',
          300: '#81c784',
          500: '#1b5e20',
          600: '#164a1a',
          700: '#0f3a14',
        },
        success: {
          100: '#c8e6c9',
          500: '#2e7d32',
          600: '#256428',
          700: '#1b4d1e',
        },
        danger: {
          100: '#ffdad6',
          500: '#ba1a1a',
          600: '#93000a',
          700: '#690005',
        },
        warning: {
          100: '#fef3c7',
          500: '#f59e0b',
          700: '#b45309',
        },
        neutral: {
          50: '#f8faf3',
          100: '#eef1e7',
          200: '#e1e4d8',
          300: '#c3c7b9',
          400: '#8e9187',
          500: '#74776e',
          600: '#5d6057',
          700: '#454840',
          800: '#2e322b',
          900: '#1a1c19',
        },
        surface: {
          dark: '#111111',
          low: '#0b0b0b',
          container: '#1d1d1d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        control: '10px',
      },
      boxShadow: {
        card: '0 1px 3px rgba(26, 28, 25, 0.08), 0 1px 2px rgba(26, 28, 25, 0.04)',
        pop: '0 16px 40px rgba(26, 28, 25, 0.16), 0 4px 10px rgba(26, 28, 25, 0.08)',
      },
    },
  },
  plugins: [],
};

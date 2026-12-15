/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#05070d',
        neon: '#66e3ff',
        violet: '#a78bfa',
        cyan: {
          50: 'rgb(var(--accent-rgb) / <alpha-value>)',
          100: 'rgb(var(--accent-rgb) / <alpha-value>)',
          200: 'rgb(var(--accent-rgb) / <alpha-value>)',
          300: 'rgb(var(--accent-rgb) / <alpha-value>)',
          400: 'rgb(var(--accent-rgb) / <alpha-value>)',
          500: 'rgb(var(--accent-rgb) / <alpha-value>)',
          600: 'rgb(var(--accent-rgb) / <alpha-value>)',
          700: 'rgb(var(--accent-rgb) / <alpha-value>)',
          800: 'rgb(var(--accent-rgb) / <alpha-value>)',
          900: 'rgb(var(--accent-rgb) / <alpha-value>)',
          950: 'rgb(var(--accent-rgb) / <alpha-value>)'
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Segoe UI', 'Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        glass: '0 1px 0 0 rgba(255,255,255,0.10) inset, 0 -1px 0 0 rgba(0,0,0,0.35) inset, 0 22px 60px -20px rgba(0,0,0,0.9)',
        glow: '0 0 0 1px rgba(102,227,255,0.35), 0 10px 40px -10px rgba(102,227,255,0.55)'
      },
      backdropBlur: { xs: '2px' }
    }
  },
  plugins: []
};

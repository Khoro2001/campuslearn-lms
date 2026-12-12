/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      },
      colors: {
        ink: '#14213d',
        paper: '#f7f4ee',
        moss: { 50: '#eef5f0', 100: '#d6e8dc', 300: '#8fc4a3', 500: '#2f7d55', 600: '#256845', 700: '#1c5236', 900: '#0f2e1f' },
        clay: { 100: '#fbe3d6', 500: '#d9733f', 600: '#c05f2d' },
        sun: { 100: '#fdf1c7', 600: '#a16207' }
      }
    }
  },
  plugins: []
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif']
      },
      colors: {
        ink: '#14213d',
        paper: '#f7f4ee',
        moss: { 50: '#eef5f0', 100: '#d6e8dc', 500: '#2f7d55', 600: '#256845', 700: '#1c5236' },
        clay: { 100: '#fbe3d6', 500: '#d9733f', 600: '#c05f2d' }
      }
    }
  },
  plugins: []
};

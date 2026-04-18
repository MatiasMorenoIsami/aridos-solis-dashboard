/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        industrial: {
          50:  '#f5f7fa',
          100: '#e4e9f0',
          200: '#c9d3e0',
          300: '#9fb1c7',
          400: '#6f86a6',
          500: '#4d6485',
          600: '#3a4f6c',
          700: '#304058',
          800: '#28364a',
          900: '#1e2939',
        },
        steel: {
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#172026',
        muted: '#667085',
        surface: '#f7f8fa',
        brand: {
          50: '#eef7ff',
          100: '#d8ecff',
          500: '#2d8cff',
          600: '#146fe0',
          700: '#0f59b7',
        },
        accent: {
          500: '#17b26a',
          600: '#079455',
        },
      },
      boxShadow: {
        soft: '0 16px 45px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};

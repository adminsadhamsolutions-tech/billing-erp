/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Roboto', 'system-ui', 'sans-serif'],
      },
      colors: {
        slate: {
          primary: '#0B132B',
        },
        accent: {
          blue: '#1D62F0',
          emerald: '#059669',
          amber: '#D97706',
          red: '#DC2626',
        },
      },
    },
  },
  plugins: [],
};

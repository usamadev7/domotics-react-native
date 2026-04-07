/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        domotics: {
          primary: '#A61E1D',
          ink: '#0f172a',
          screen: '#F3F1EE',
          wash: 'rgba(166, 30, 29, 0.07)',
        },
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '20px',
      },
    },
  },
  plugins: [],
};

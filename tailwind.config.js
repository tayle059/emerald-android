/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1B2250',
        'primary-200': '#6282E3',
        surface: '#0F1226',
        text: '#FFFFFF',
        'text-dim': '#D5D9FF',
        accent: '#86E3CE',
        success: '#43D1A0',
        warning: '#FFB648',
        error: '#FF6B6B',
        card: '#14183A',
        chip: '#1C234F'
      },
      borderRadius: {
        xs: '8px',
        sm: '12px',
        md: '16px',
        lg: '24px',
        xl: '32px'
      },
      spacing: {
        1: '4px',
        2: '8px',
        3: '12px',
        4: '16px',
        6: '24px',
        8: '32px'
      }
    }
  },
  plugins: []
};


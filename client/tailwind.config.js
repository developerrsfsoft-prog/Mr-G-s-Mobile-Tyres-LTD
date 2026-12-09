/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          red: '#F5B800',
          'red-dark': '#D99E00',
          'red-light': '#FFD447',
          charcoal: '#0E1015',
          graphite: '#161A22',
          slate: '#232834',
          silver: '#CBD5E1',
          amber: '#F5B800',
        },
      },
      fontFamily: {
        display: ['"Barlow Condensed"', '"Outfit"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 30px rgba(14, 16, 21, 0.08)',
        'card-dark': '0 14px 40px rgba(0, 0, 0, 0.35)',
        red: '0 8px 24px rgba(245, 184, 0, 0.32)',
      },
    },
  },
  plugins: [],
};

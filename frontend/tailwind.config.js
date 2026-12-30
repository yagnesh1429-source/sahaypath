/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F2',
        ivoryBorder: '#E8DFD3',
        inputBorder: '#E2D8CA',
        ink: '#1E2433',
        mutedSlate: '#5C6475',
        terracotta: '#D96B43',
        terracottaDark: '#C25934',
        civicIndigo: '#5B6EC7',
        marigold: '#F4C95D',
        leafEmerald: '#15803D',
        twilight: '#131722',
        twilightCard: '#1C2232'
      },
      fontFamily: {
        sans: ['"Nunito"', 'system-ui', '-apple-system', 'sans-serif']
      },
      boxShadow: {
        warm: '0 10px 30px rgba(30, 36, 51, 0.06)',
        warmLg: '0 18px 40px rgba(30, 36, 51, 0.09)'
      }
    }
  },
  plugins: []
};

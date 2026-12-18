/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        who: ['Inter', 'Roboto', 'system-ui', 'sans-serif'],
      },
      colors: {
        kemkes: {
          50: '#F0FCFB',
          100: '#E1FBFA',
          500: '#16B3AC',
          600: '#128F8A',
          700: '#0D6B67',
        },
        who: {
          title: '#1A5C8E',
          primary: '#0093D5',
          navy: '#124E78',
          soft: '#6CB4E4',
          pale: '#DCEEF5',
          amber: '#E88D22',
          magenta: '#D6286C',
          olive: '#76A82E',
          purple: '#7E57C2',
          text: '#1F2937',
          muted: '#5A6577',
          grid: '#CBD5E1',
          axis: '#334155',
        },
      },
    },
  },
  plugins: [],
}

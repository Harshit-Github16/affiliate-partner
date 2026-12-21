/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,jsx}',
    './src/components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      colors: {
        brand: {
          50: '#f4f7f0',
          100: '#e8efe1',
          200: '#d2dfc9',
          300: '#b5cda7',
          400: '#88a878',
          500: '#668c4b',
          600: '#496a3f',
          700: '#36553a',
          800: '#274432',
          900: '#1c3025',
          950: '#16241f',
        },
      },
    },
  },
  plugins: [],
};

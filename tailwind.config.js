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
          50: '#f3f6fa',
          100: '#e6edf4',
          200: '#c6d6e5',
          300: '#93aec6',
          400: '#527b9b',
          500: '#031d44',
          600: '#031d44',
          700: '#031d44',
          800: '#04395e',
          900: '#031d44',
          950: '#031d44',
        },
      },
    },
  },
  plugins: [],
};

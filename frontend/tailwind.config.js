/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: {
          light: '#F7F7F5',
          dark: '#0B0B0C',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#121214',
        },
        subtle: {
          light: '#F1F1EE',
          dark: '#18181B',
        },
      },
    },
  },
  plugins: [],
};

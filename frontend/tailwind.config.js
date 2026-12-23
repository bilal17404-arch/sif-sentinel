/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#13261B',
          900: '#182F21',
          850: '#1B3626',
          DEFAULT: '#1F3D2B',
          800: '#1F3D2B',
          700: '#274C36',
          600: '#315E43',
          500: '#417155',
          400: '#628B72',
          300: '#94B09E',
          200: '#C5D5CA',
          100: '#E2ECE5',
          50: '#EFF4F0',
        },
        sand: {
          DEFAULT: '#E8DCC4',
          50: '#FBF8F2',
          100: '#F4EDE0',
          200: '#E8DCC4',
          300: '#D9CBB0',
          400: '#C7B594',
          500: '#A99672',
          600: '#7D6E52',
          700: '#5A4F3B',
        },
        electric: {
          DEFAULT: '#8B5CF6',
          50: '#F5F1FE',
          100: '#EBE4FD',
          200: '#D8CBFB',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
        },
        rust: {
          50: '#FBF0EE',
          100: '#F4DDD9',
          200: '#E5BBB4',
          500: '#B54437',
          600: '#96342A',
          700: '#782820',
        },
        ochre: {
          50: '#FAF3E4',
          100: '#F2E2BF',
          200: '#E2CA96',
          600: '#8E6215',
          700: '#6F4C0E',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(31, 61, 43, 0.05), 0 4px 12px rgba(31, 61, 43, 0.04)',
        'card-hover': '0 2px 6px rgba(31, 61, 43, 0.07), 0 10px 24px rgba(31, 61, 43, 0.06)',
        modal: '0 20px 50px rgba(19, 38, 27, 0.22), 0 4px 16px rgba(19, 38, 27, 0.1)',
      },
    },
  },
  plugins: [],
}

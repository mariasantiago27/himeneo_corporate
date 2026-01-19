/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#88304e',
        },
        secondary: {
          light: '#f2f2eb',
          DEFAULT: '#977f75',
          medium: '#c18c86',
          dark: '#282b3c',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      screens: {
        // Mobile-first: breakpoints mínimos
        'xs': '375px',
        'sm': '430px',
        // Desktop como fallback
        'md': '768px',
        'lg': '1024px',
      },
      animation: {
        'pulse': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}

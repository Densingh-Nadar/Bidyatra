/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        navy: { DEFAULT: '#142B4A', 700: '#1c3a62', 50: '#eef2f7' },
        saffron: { DEFAULT: '#FF8A00', 600: '#e07900', 50: '#fff4e5' },
        teal: { DEFAULT: '#1FA89E', 700: '#0f8a82', 50: '#e8f6f5' }, // taken from the logo
        mist: '#F5F7FA',
        ink: '#202B3C',
        sos: '#E53935'
      },
      boxShadow: { soft: '0 8px 30px -12px rgba(20,43,74,.25)' }
    }
  },
  plugins: []
};

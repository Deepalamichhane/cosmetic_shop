/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          light: '#FDF2F8',   // Very light pink/blush
          DEFAULT: '#FBCFE8', // Soft Pink
          dark: '#BE185D',    // Deep Rose for CTA buttons
          sage: '#E2E8F0',    // Soft Grey/Sage for backgrounds
        },
        text: {
          main: '#334155',    // Soft charcoal
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },

      keyframes: {
        'cart-bounce': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.15)' }, // Subtle pop
        }
      },
      animation: {
        'cart-bounce': 'cart-bounce 0.3s ease-in-out'
      }
    }
  },
  plugins: [],
}



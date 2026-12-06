import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sand: {
          50: '#FAF6F0',
          100: '#F3E9D8',
          200: '#E5D3B3',
        },
        gold: {
          300: '#F3E5AB',
          500: '#D4AF37',
          600: '#B89225',
        },
        espresso: {
          900: '#3E2C1C',
        },
        taupe: {
          600: '#7A634E',
        },
        palm: {
          500: '#6B7F6A',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        gala: '0 20px 50px -15px rgba(62, 44, 28, 0.14)',
        'gold-glow': '0 0 28px rgba(212, 175, 55, 0.45)',
        'gold-subtle': '0 8px 24px -6px rgba(212, 175, 55, 0.28)',
      },
      backgroundImage: {
        'beach-gala':
          'radial-gradient(circle at 18% 12%, rgba(243, 229, 171, 0.45), transparent 44%), radial-gradient(circle at 84% 18%, rgba(229, 211, 179, 0.55), transparent 48%), linear-gradient(180deg, #FAF6F0 0%, #F3E9D8 100%)',
        'gold-metallic':
          'linear-gradient(135deg, #F3E5AB 0%, #D4AF37 48%, #B89225 100%)',
        'gold-shimmer':
          'linear-gradient(110deg, transparent 25%, rgba(243, 229, 171, 0.65) 50%, transparent 75%)',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'pulse-gold': {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.06)' },
        },
      },
      animation: {
        shimmer: 'shimmer 2.6s ease-in-out infinite',
        float: 'float 6s ease-in-out infinite',
        'pulse-gold': 'pulse-gold 3.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;

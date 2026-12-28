import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        crimson: {
          DEFAULT: '#9E1B24',
          deep: '#7A1119',
          bright: '#B8232E',
          soft: '#C94452',
        },
        paper: {
          DEFAULT: '#FAF6F0',
          aged: '#F2E9DC',
          border: '#DFD2C0',
        },
        ink: {
          DEFAULT: '#2B2625',
          muted: '#5C4E4B',
        },
        gold: {
          light: '#E8C574',
          DEFAULT: '#D4A351',
          deep: '#8A621B',
        },
        obsidian: {
          DEFAULT: '#050507',
          panel: '#0E0E14',
          border: '#242330',
        },
        roseCode: {
          DEFAULT: '#FF7AA8',
          crimson: '#E63956',
          pearl: '#F5ECE2',
          ivory: '#F4EDE4',
          muted: '#A6A1B0',
        },
        museum: {
          wall: '#F6F1EA',
          floor: '#DCC9B0',
          brass: '#C99A45',
          ink: '#241F1C',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        hand: ['"Caveat"', 'cursive'],
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        paper: '0 14px 36px -14px rgba(43, 18, 20, 0.38)',
        polaroid: '0 12px 28px -10px rgba(34, 12, 15, 0.42)',
        'polaroid-lift': '0 22px 44px -12px rgba(34, 12, 15, 0.55)',
        dock: '0 16px 40px -12px rgba(10, 6, 8, 0.45)',
      },
    },
  },
  plugins: [],
} satisfies Config;

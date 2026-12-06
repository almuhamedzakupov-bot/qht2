import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#050b18', 900: '#0a1630', 800: '#0d1b3a', 700: '#12305e' },
        line: '#1c3158',
        mist: '#8fa6c8',
        ice: '#eaf3ff',
        accent: '#19d3e6',
      },
    },
  },
  plugins: [],
};
export default config;

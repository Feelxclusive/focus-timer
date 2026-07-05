import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './modules/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#0b0f14',
          raised: '#121821',
          overlay: '#1a2230',
        },
        line: '#232d3d',
        ink: {
          DEFAULT: '#e6ebf2',
          dim: '#8b96a8',
          faint: '#5c6778',
        },
        accent: {
          DEFAULT: '#4f9cf9',
          warm: '#f9a04f',
          good: '#3ecf8e',
          bad: '#f45b69',
        },
      },
    },
  },
  plugins: [],
};

export default config;

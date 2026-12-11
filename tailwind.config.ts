import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './modules/**/*.{ts,tsx}'],
  theme: { extend: { colors: { institute: '#059B8A' } } },
  plugins: [],
};
export default config;

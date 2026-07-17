import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        background: '#f5faf8',
        surface: '#ffffff',
        muted: '#f0f5f2',
        border: '#d7e2df',
        ink: '#171d1c',
        subtext: '#52615e',
        primary: '#00685f',
        primaryDark: '#005049',
        primarySoft: '#dff8f3',
        secondary: '#006c49',
        amber: '#a36700',
        amberSoft: '#ffefd8',
        danger: '#ba1a1a',
        dangerSoft: '#ffdad6',
        success: '#0b7a53',
        successSoft: '#dcfce7'
      },
      boxShadow: {
        card: '0 14px 40px rgba(0, 80, 73, 0.08)',
        soft: '0 6px 20px rgba(17, 29, 28, 0.06)'
      },
      borderRadius: {
        card: '1.5rem'
      }
    }
  },
  plugins: []
};
export default config;

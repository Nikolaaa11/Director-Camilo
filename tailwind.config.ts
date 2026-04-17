import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Helvetica Neue"',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
        display: ['Fraunces', 'Georgia', 'serif'],
        mono: [
          'ui-monospace',
          '"SF Mono"',
          '"JetBrains Mono"',
          'Menlo',
          'Consolas',
          'monospace',
        ],
      },
      colors: {
        // Apple-inspired neutrals
        canvas: '#fafafa',
        surface: '#ffffff',
        border: {
          DEFAULT: '#e8e8ed',
          soft: '#f2f2f4',
          strong: '#d2d2d7',
        },
        ink: {
          DEFAULT: '#1d1d1f',
          secondary: '#424245',
          muted: '#6e6e73',
          subtle: '#86868b',
        },
        // Semantic (Apple system colors)
        success: { DEFAULT: '#30a46c', soft: '#e9f5ee' },
        warning: { DEFAULT: '#d97706', soft: '#fef4e6' },
        danger: { DEFAULT: '#dc2626', soft: '#fce8e8' },
        info: { DEFAULT: '#0071e3', soft: '#e6f1fd' },
        accent: { DEFAULT: '#0071e3', soft: '#e6f1fd' },
        // Sector identity (softened for white canvas)
        sector: {
          verde: '#4a8c1a',
          azul: '#0071e3',
          extension: '#c94f28',
          rojo1: '#c8323c',
          rojo2: '#b03160',
          maao: '#5e55c6',
        },
      },
      borderRadius: {
        xl: '14px',
        '2xl': '20px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(0, 0, 0, 0.04)',
        'card-hover':
          '0 4px 12px rgba(0, 0, 0, 0.06), 0 0 0 1px rgba(0, 0, 0, 0.05)',
        glass:
          '0 1px 0 rgba(255, 255, 255, 0.6) inset, 0 1px 3px rgba(0, 0, 0, 0.06)',
      },
      backdropBlur: {
        xs: '2px',
      },
      letterSpacing: {
        tightest: '-0.035em',
        tighter2: '-0.022em',
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      animation: {
        'fade-in': 'fadeIn 400ms ease-out',
        'slide-up': 'slideUp 500ms cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;

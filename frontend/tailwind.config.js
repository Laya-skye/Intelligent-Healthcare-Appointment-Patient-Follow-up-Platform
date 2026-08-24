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
          DEFAULT: '#0F766E',
          dark: '#115E59',
          light: '#0d9488',
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0F766E',
          700: '#115E59',
          800: '#134e4a',
          900: '#042f2e',
        },
        secondary: {
          DEFAULT: '#0284C7',
          light: '#38bdf8',
          dark: '#0369a1',
          50: '#f0f9ff',
          100: '#e0f2fe',
        },
        appBg: '#F8FAFC',
        appText: '#0F172A',
        appMuted: '#64748B',
        appBorder: '#E2E8F0',
        success: {
          DEFAULT: '#16A34A',
          50: '#f0fdf4',
          100: '#dcfce7',
        },
        warning: {
          DEFAULT: '#D97706',
          50: '#fffbeb',
          100: '#fef3c7',
        },
        danger: {
          DEFAULT: '#DC2626',
          50: '#fef2f2',
          100: '#fee2e2',
        },
        // "Modern Clinical Glass" dark theme tokens
        base: { 950: '#050B14', 900: '#0A121F', 800: '#0F1B2D', 700: '#16273D' },
        glass: {
          surface: 'rgba(20, 35, 56, 0.55)',
          surfaceHover: 'rgba(24, 42, 66, 0.68)',
          surfaceStrong: 'rgba(15, 27, 45, 0.75)',
          border: 'rgba(148, 197, 213, 0.14)',
          borderHover: 'rgba(94, 234, 212, 0.28)',
        },
        ink: { primary: '#F1F5F9', secondary: '#B8C5D6', muted: '#7C8CA3', disabled: '#4B5A70' },
        brand: {
          DEFAULT: '#2DD4BF', glow: '#5EEAD4', dim: '#0D9488',
          50: '#F0FDFA', 100: '#CCFBF1', 200: '#99F6E4', 300: '#5EEAD4',
          400: '#2DD4BF', 500: '#14B8A6', 600: '#0D9488', 700: '#0F766E', 800: '#115E59', 900: '#134E4A',
        },
        accent: { DEFAULT: '#38BDF8', glow: '#7DD3FC' },
        // Deliberate: Admin portal uses its own indigo accent for role distinction — don't unify to brand teal.
        roleAdmin: { DEFAULT: '#818CF8', glow: '#A5B4FC' },
        statusSuccess: { DEFAULT: '#34D399', bg: 'rgba(52,211,153,0.12)', border: 'rgba(52,211,153,0.28)' },
        statusWarning: { DEFAULT: '#FBBF24', bg: 'rgba(251,191,36,0.12)', border: 'rgba(251,191,36,0.28)' },
        statusDanger:  { DEFAULT: '#FB7185', bg: 'rgba(251,113,133,0.12)', border: 'rgba(251,113,133,0.28)' },
        statusInfo:    { DEFAULT: '#38BDF8', bg: 'rgba(56,189,248,0.12)', border: 'rgba(56,189,248,0.28)' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(15, 23, 42, 0.07), 0 4px 6px -2px rgba(15, 23, 42, 0.04)',
        'card': '0 1px 3px 0 rgba(15, 23, 42, 0.04), 0 1px 2px -1px rgba(15, 23, 42, 0.03)',
        'glass': '0 8px 32px 0 rgba(0,0,0,0.37)',
        'glass-sm': '0 4px 16px 0 rgba(0,0,0,0.25)',
        'glow-primary': '0 0 24px 0 rgba(45,212,191,0.35)',
        'glow-accent': '0 0 24px 0 rgba(56,189,248,0.30)',
        'glow-admin': '0 0 24px 0 rgba(129,140,248,0.30)',
        'inner-glass': 'inset 0 1px 0 0 rgba(255,255,255,0.06)',
      },
      backdropBlur: { xs: '2px' },
    },
  },
  plugins: [],
}

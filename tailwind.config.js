/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--rgb-canvas) / <alpha-value>)',
        'canvas-secondary': 'rgb(var(--rgb-canvas-sec) / <alpha-value>)',
        'nav-surface': 'rgb(var(--rgb-nav-surface) / <alpha-value>)',
        surface: 'rgb(var(--rgb-surface) / <alpha-value>)',
        'surface-alt': 'rgb(var(--rgb-surface-alt) / <alpha-value>)',
        ink: 'rgb(var(--rgb-text-primary) / <alpha-value>)',
        'ink-secondary': 'rgb(var(--rgb-text-secondary) / <alpha-value>)',
        'ink-muted': 'rgb(var(--rgb-text-muted) / <alpha-value>)',
        hairline: 'rgb(var(--rgb-border) / <alpha-value>)',
        brand: 'rgb(var(--rgb-brand) / <alpha-value>)',
        'brand-fg': 'rgb(var(--rgb-brand-fg) / <alpha-value>)',
        'brand-highlight': 'rgb(var(--rgb-brand-highlight) / <alpha-value>)',
        'brand-hover': 'rgb(var(--rgb-brand-hover) / <alpha-value>)',
        success: 'rgb(var(--rgb-success) / <alpha-value>)',
        warning: 'rgb(var(--rgb-warning) / <alpha-value>)',
        danger: 'rgb(var(--rgb-error) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'surface-sm': 'var(--shadow-sm)',
        'surface-md': 'var(--shadow-md)',
        'brand-glow': 'var(--shadow-brand)',
      },
    },
  },
  plugins: [],
};

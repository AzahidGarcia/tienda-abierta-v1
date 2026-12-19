import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Colores de la marca: definidos como variables CSS en app/globals.css
        // (formato "R G B" para que funcionen las opacidades, p. ej. bg-brand-accent/10).
        // Para cambiar la paleta, edita solo esas variables.
        brand: {
          accent: 'rgb(var(--color-accent) / <alpha-value>)',
          ink:    'rgb(var(--color-ink) / <alpha-value>)',
          muted:  'rgb(var(--color-muted) / <alpha-value>)',
          subtle: 'rgb(var(--color-subtle) / <alpha-value>)',
          fondo:  'rgb(var(--color-fondo) / <alpha-value>)',
          white:  '#FFFFFF',
        },
      },
      // Esquinas que elige Panel → Apariencia: clase rounded-tema
      borderRadius: { tema: 'var(--radio)' },
      fontFamily: {
        // Las fuentes las elige Panel → Apariencia (packages/shared/apariencia.ts)
        sans:    ['var(--fuente-texto)', 'system-ui', 'sans-serif'],
        display: ['var(--fuente-titulos)', 'Georgia', 'serif'],
      },
      keyframes: {
        'color-fade': {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.6' },
        },
      },
      animation: {
        'color-fade':  'color-fade 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

export default config

import type { Config } from 'tailwindcss'
import animate from 'tailwindcss-animate'

const config: Config = {
  darkMode: ['class'],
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
        // shadcn/ui design tokens (CSS variable-based)
        border: 'hsl(var(--border))',
        input:  'hsl(var(--input))',
        ring:   'rgb(var(--color-accent) / <alpha-value>)',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        // primary sigue al color de acento de Panel → Apariencia
        primary: {
          DEFAULT:    'rgb(var(--color-accent) / <alpha-value>)',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT:    'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT:    'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT:    'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT:    'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT:    'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT:    'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        tema: 'var(--radio)',
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        // Las fuentes las elige Panel → Apariencia (packages/shared/apariencia.ts)
        sans:    ['var(--fuente-texto)', 'system-ui', 'sans-serif'],
        display: ['var(--fuente-titulos)', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [animate],
}

export default config

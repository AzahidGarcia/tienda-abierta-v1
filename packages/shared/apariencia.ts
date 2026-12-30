// ============================================================
// @tienda/shared/apariencia — cómo se ve la tienda.
//
// Regla que vive aquí: los temas predefinidos, las fuentes que se pueden
// elegir, las secciones de la portada y cómo se convierte todo eso en
// variables CSS. El panel (Apariencia) guarda un objeto `Apariencia` en
// app_config (llave "apariencia") y la tienda lo aplica al cargar.
//
// Nada de lo que llega de la base se usa sin pasar por
// normalizarApariencia(): así un valor raro (un color mal escrito, una
// fuente que no existe) nunca rompe la tienda; se cambia por el valor del
// tema por defecto.
//
// Los textos van marcados con marca(): se traducen al pintarlos, con t().
//
// Si cambias esto, revisa docs/MAPA.md para ver a quién afecta.
// ============================================================

import { marca } from './idiomas.ts'

// ── Fuentes ─────────────────────────────────────────────────
// Cada fuente se carga en storefront/lib/fuentes.ts y backoffice/lib/fuentes.ts
// con next/font (se sirven desde tu propio dominio, sin llamar a Google).
// La variable CSS de cada una tiene que coincidir con la de este listado.
export const FUENTES = {
  jakarta:   { nombre: 'Plus Jakarta Sans', variable: '--font-jakarta',   estilo: marca('Sans moderna') },
  inter:     { nombre: 'Inter',             variable: '--font-inter',     estilo: marca('Sans neutra') },
  manrope:   { nombre: 'Manrope',           variable: '--font-manrope',   estilo: marca('Sans geométrica') },
  grotesk:   { nombre: 'Space Grotesk',     variable: '--font-grotesk',   estilo: marca('Sans con carácter') },
  fraunces:  { nombre: 'Fraunces',          variable: '--font-fraunces',  estilo: marca('Serif editorial') },
  dmserif:   { nombre: 'DM Serif Display',  variable: '--font-dmserif',   estilo: marca('Serif elegante') },
  lora:      { nombre: 'Lora',              variable: '--font-lora',      estilo: marca('Serif clásica') },
} as const

export type FuenteId = keyof typeof FUENTES
export const FUENTE_IDS = Object.keys(FUENTES) as FuenteId[]

// ── Secciones de la portada ─────────────────────────────────
export const SECCIONES_PORTADA = {
  hero:       marca('Portada principal (título y botones)'),
  categorias: marca('Categorías'),
  productos:  marca('Productos'),
  nosotros:   marca('Acerca de nosotros'),
} as const

export type SeccionId = keyof typeof SECCIONES_PORTADA
export const SECCION_IDS = Object.keys(SECCIONES_PORTADA) as SeccionId[]

export type Esquinas = 'rectas' | 'suaves' | 'redondas'
export type Columnas = 2 | 3 | 4

export interface Apariencia {
  tema: string                    // id del tema del que partió (solo informativo)
  colores: {
    acento: string                // botones, enlaces y detalles (#RRGGBB)
    texto: string                 // texto principal y bloques oscuros
    fondo: string                 // fondo de las páginas
    suave: string                 // bordes y fondos suaves
    secundario: string            // texto secundario
  }
  fuentes: { titulos: FuenteId; texto: FuenteId }
  titulosMayusculas: boolean
  esquinas: Esquinas
  columnas: Columnas              // productos por fila en computadora
  portada: { id: SeccionId; visible: boolean }[]
}

// ── Temas predefinidos ──────────────────────────────────────
const PORTADA_COMPLETA = SECCION_IDS.map(id => ({ id, visible: true }))

export interface Tema { id: string; nombre: string; descripcion: string; apariencia: Apariencia }

export const TEMAS: Tema[] = [
  {
    id: 'lino', nombre: marca('Lino'), descripcion: marca('Cálido y editorial: fondo crema, títulos con serif y acento terracota.'),
    apariencia: {
      tema: 'lino',
      colores: { acento: '#B4532A', texto: '#1C1917', fondo: '#FAF7F2', suave: '#EAE4DA', secundario: '#6B635A' },
      fuentes: { titulos: 'fraunces', texto: 'jakarta' },
      titulosMayusculas: false, esquinas: 'suaves', columnas: 3, portada: PORTADA_COMPLETA,
    },
  },
  {
    id: 'grafito', nombre: marca('Grafito'), descripcion: marca('Limpio y neutro: blanco, gris carbón y azul.'),
    apariencia: {
      tema: 'grafito',
      colores: { acento: '#2F5BD3', texto: '#111827', fondo: '#FFFFFF', suave: '#E5E7EB', secundario: '#6B7280' },
      fuentes: { titulos: 'inter', texto: 'inter' },
      titulosMayusculas: false, esquinas: 'suaves', columnas: 4, portada: PORTADA_COMPLETA,
    },
  },
  {
    id: 'bosque', nombre: marca('Bosque'), descripcion: marca('Natural y sereno: verdes suaves y serif elegante.'),
    apariencia: {
      tema: 'bosque',
      colores: { acento: '#3F6B4F', texto: '#1E2A23', fondo: '#F5F7F3', suave: '#DFE6DC', secundario: '#5F6E64' },
      fuentes: { titulos: 'dmserif', texto: 'manrope' },
      titulosMayusculas: false, esquinas: 'redondas', columnas: 3, portada: PORTADA_COMPLETA,
    },
  },
  {
    id: 'coral', nombre: marca('Coral'), descripcion: marca('Alegre y moderno: coral sobre blanco cálido, títulos en mayúsculas.'),
    apariencia: {
      tema: 'coral',
      colores: { acento: '#C2413D', texto: '#2A2024', fondo: '#FFFAF8', suave: '#F2E4E0', secundario: '#7A6A6E' },
      fuentes: { titulos: 'grotesk', texto: 'grotesk' },
      titulosMayusculas: true, esquinas: 'redondas', columnas: 4, portada: PORTADA_COMPLETA,
    },
  },
  {
    id: 'arena', nombre: marca('Arena'), descripcion: marca('Sobrio y clásico: tonos arena, dorado y serif tradicional.'),
    apariencia: {
      tema: 'arena',
      colores: { acento: '#8A6A2F', texto: '#2B2721', fondo: '#F7F3EC', suave: '#E7DFD1', secundario: '#6F665A' },
      fuentes: { titulos: 'lora', texto: 'manrope' },
      titulosMayusculas: false, esquinas: 'rectas', columnas: 3, portada: PORTADA_COMPLETA,
    },
  },
]

export const APARIENCIA_POR_DEFECTO: Apariencia = TEMAS[0].apariencia

// ── Validación ──────────────────────────────────────────────
const HEX = /^#[0-9a-fA-F]{6}$/

function color(valor: unknown, respaldo: string): string {
  return typeof valor === 'string' && HEX.test(valor.trim()) ? valor.trim().toUpperCase() : respaldo
}

function fuente(valor: unknown, respaldo: FuenteId): FuenteId {
  return typeof valor === 'string' && valor in FUENTES ? (valor as FuenteId) : respaldo
}

/**
 * Convierte lo que venga de la base (o del formulario) en una Apariencia válida.
 * Lo que falte o esté mal se toma del tema por defecto. La portada siempre trae
 * las cuatro secciones, sin repetidas, en el orden guardado.
 */
export function normalizarApariencia(entrada: unknown): Apariencia {
  const d = APARIENCIA_POR_DEFECTO
  const e = (entrada && typeof entrada === 'object' ? entrada : {}) as Record<string, unknown>
  const c = (e.colores && typeof e.colores === 'object' ? e.colores : {}) as Record<string, unknown>
  const f = (e.fuentes && typeof e.fuentes === 'object' ? e.fuentes : {}) as Record<string, unknown>

  // Portada: primero las secciones guardadas (válidas y sin repetir), luego las que falten
  const vistas = new Set<SeccionId>()
  const portada: Apariencia['portada'] = []
  for (const s of Array.isArray(e.portada) ? e.portada : []) {
    const id = (s as { id?: unknown })?.id
    if (typeof id === 'string' && id in SECCIONES_PORTADA && !vistas.has(id as SeccionId)) {
      vistas.add(id as SeccionId)
      portada.push({ id: id as SeccionId, visible: (s as { visible?: unknown }).visible !== false })
    }
  }
  for (const id of SECCION_IDS) if (!vistas.has(id)) portada.push({ id, visible: true })

  return {
    tema: typeof e.tema === 'string' ? e.tema.slice(0, 40) : d.tema,
    colores: {
      acento:     color(c.acento, d.colores.acento),
      texto:      color(c.texto, d.colores.texto),
      fondo:      color(c.fondo, d.colores.fondo),
      suave:      color(c.suave, d.colores.suave),
      secundario: color(c.secundario, d.colores.secundario),
    },
    fuentes: { titulos: fuente(f.titulos, d.fuentes.titulos), texto: fuente(f.texto, d.fuentes.texto) },
    titulosMayusculas: typeof e.titulosMayusculas === 'boolean' ? e.titulosMayusculas : d.titulosMayusculas,
    esquinas: e.esquinas === 'rectas' || e.esquinas === 'suaves' || e.esquinas === 'redondas' ? e.esquinas : d.esquinas,
    columnas: e.columnas === 2 || e.columnas === 3 || e.columnas === 4 ? e.columnas : d.columnas,
    portada,
  }
}

// ── Colores ─────────────────────────────────────────────────
/** "#B4532A" → "180 83 42" (formato que usa Tailwind para aplicar opacidad). */
export function hexARgb(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`
}

/** Contraste WCAG entre dos colores (1 a 21). 4.5 o más se lee bien. */
export function contraste(a: string, b: string): number {
  const luz = (hex: string) => {
    const [r, g, bl] = hexARgb(hex).split(' ').map(Number).map(v => {
      const x = v / 255
      return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [l1, l2] = [luz(a), luz(b)].sort((x, y) => y - x)
  return Math.round(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100
}

const RADIOS: Record<Esquinas, string> = { rectas: '0.25rem', suaves: '0.75rem', redondas: '1.5rem' }

/** Variables CSS que aplica la tienda (y la vista previa del panel). */
export function variablesApariencia(a: Apariencia): Record<string, string> {
  return {
    '--color-accent': hexARgb(a.colores.acento),
    '--color-ink': hexARgb(a.colores.texto),
    '--color-fondo': hexARgb(a.colores.fondo),
    '--color-muted': hexARgb(a.colores.suave),
    '--color-subtle': hexARgb(a.colores.secundario),
    '--fuente-titulos': `var(${FUENTES[a.fuentes.titulos].variable})`,
    '--fuente-texto': `var(${FUENTES[a.fuentes.texto].variable})`,
    '--titulos-transform': a.titulosMayusculas ? 'uppercase' : 'none',
    '--titulos-espaciado': a.titulosMayusculas ? '0.02em' : '-0.01em',
    '--radio': RADIOS[a.esquinas],
  }
}

/** Las mismas variables como texto CSS para un <style> en la página. */
export function cssApariencia(a: Apariencia): string {
  const cuerpo = Object.entries(variablesApariencia(a)).map(([k, v]) => `${k}:${v};`).join('')
  return `:root{${cuerpo}}`
}

// ============================================================
// @tienda/shared/nichos: presets por tipo de negocio ("nicho").
//
// Regla que vive aquí: qué textos de ejemplo, categorías, nombres y
// secciones de producto usa cada tipo de comercio. Así la misma tienda
// sirve para comida, ropa, artesanías, abarrotes o belleza sin tocar código:
// se elige con la variable NEXT_PUBLIC_NICHO (en la tienda Y en el panel).
//
// Cómo agregar un nicho nuevo: copia el preset `generico`, cámbiale el
// nombre y los textos, y agrégalo a PRESETS_NICHO. Deja los textos dentro de
// marca() para que se puedan traducir (se pintan con t()). No hace falta tocar la
// base de datos: las columnas que un nicho no usa simplemente se ocultan.
//
// Sobre las columnas de la base que vienen del ejemplo de jugos:
//   * Los sellos usan las columnas badge_cold_pressed, badge_no_sugar y
//     badge_no_preservatives. Cada nicho decide cuáles muestra y con qué texto.
//   * "Ingredientes" usa ingredients_combo, ingredients_list y
//     functional_dose_label (ingrediente destacado).
//
// Si cambias esto, revisa docs/MAPA.md para ver a quién afecta.
// ============================================================

import type { ModoEntrega } from './entrega.ts'
import { marca, traducirSiEsDeFabrica, type Traductor } from './idiomas.ts'

export const NOMBRES_NICHO = ['generico', 'alimentos', 'ropa', 'artesanias', 'abarrotes', 'belleza'] as const
export type NombreNicho = (typeof NOMBRES_NICHO)[number]

// Tipos de producto de la base (product_type_enum). 'simple' es el normal;
// 'juice' y 'shot' vienen del ejemplo de jugos y 'bundle' es un paquete.
export type TipoProducto = 'simple' | 'juice' | 'shot' | 'bundle'

// Columnas de sellos que existen en la tabla products
export type ColumnaSello = 'badge_cold_pressed' | 'badge_no_sugar' | 'badge_no_preservatives'

export interface PresetNicho {
  nombre: NombreNicho
  // Cómo se llama el nicho en el panel y en la documentación
  etiqueta: string
  // Textos de ejemplo (la tienda los cambia con NEXT_PUBLIC_ESLOGAN o desde el contenido del panel)
  tagline: string
  descripcion: string
  // Categorías de la portada y del formulario de productos (products.objective)
  categorias: { name: string; color: string }[]
  // Cómo se llama la variante de un producto: Tamaño, Talla, Presentación, Modelo...
  nombreVariante: string
  // Ejemplo que se muestra en el campo de la variante
  ejemploVariante: string
  // Tipos de producto que se ofrecen en el panel, con su etiqueta (singular y plural)
  tiposProducto: { tipo: TipoProducto; etiqueta: string; plural: string }[]
  // Qué secciones de la ficha de producto se muestran en la tienda y en el panel
  secciones: {
    ingredientes: boolean
    tablaNutricional: boolean
    sellos: boolean
    contenidoNeto: boolean
    advertencias: boolean
  }
  // Texto de cada sello que este nicho usa (los que no aparecen no se muestran)
  sellos: Partial<Record<ColumnaSello, string>>
  // Ejemplo para el campo "contenido neto" (vacío si el nicho no lo usa)
  ejemploContenido: string
  // Modos de entrega que se activan si la tienda no define NEXT_PUBLIC_ENTREGA
  entregaSugerida: ModoEntrega[]
}

// Etiquetas que se usan si un nicho no define un tipo (por ejemplo, un
// producto viejo de tipo "juice" en una tienda de ropa).
export const ETIQUETA_TIPO_GENERICA: Record<TipoProducto, string> = {
  simple: marca('Producto'),
  juice:  marca('Bebida'),
  shot:   marca('Shot'),
  bundle: marca('Paquete'),
}

const SIN_SECCIONES = {
  ingredientes: false, tablaNutricional: false, sellos: false, contenidoNeto: false, advertencias: false,
}

export const PRESETS_NICHO: Record<NombreNicho, PresetNicho> = {
  // Por defecto: sirve para casi cualquier comercio pequeño
  generico: {
    nombre: 'generico',
    etiqueta: marca('Genérico (cualquier comercio)'),
    tagline: marca('Tu tienda en línea'),
    descripcion: marca('Elige tus productos, haz tu pedido en línea y recíbelo como prefieras.'),
    categorias: [
      { name: marca('Novedades'),     color: '#2563EB' },
      { name: marca('Más vendidos'),  color: '#D97706' },
      { name: marca('Ofertas'),       color: '#BE123C' },
      { name: marca('Paquetes'),      color: '#374151' },
    ],
    nombreVariante: marca('Presentación'),
    ejemploVariante: marca('Única'),
    tiposProducto: [
      { tipo: 'simple', etiqueta: marca('Producto'), plural: marca('Productos') },
      { tipo: 'bundle', etiqueta: marca('Paquete'),  plural: marca('Paquetes') },
    ],
    secciones: { ...SIN_SECCIONES, advertencias: true },
    sellos: {},
    ejemploContenido: '',
    entregaSugerida: ['recoger', 'zonas'],
  },

  // Comida y bebida: panadería, café, repostería, despensa, comida preparada
  alimentos: {
    nombre: 'alimentos',
    etiqueta: marca('Alimentos y bebidas'),
    tagline: marca('Hecho con calma, cada día'),
    descripcion: marca('Pan, despensa y bebidas preparados en casa. Haz tu pedido y pasa por él o te lo llevamos.'),
    categorias: [
      { name: marca('Panadería'), color: '#B45309' },
      { name: marca('Despensa'),  color: '#4D7C0F' },
      { name: marca('Bebidas'),   color: '#0369A1' },
      { name: marca('Paquetes'),  color: '#475569' },
    ],
    nombreVariante: marca('Presentación'),
    ejemploVariante: marca('Bolsa 500 g'),
    tiposProducto: [
      { tipo: 'simple', etiqueta: marca('Alimento'), plural: marca('Alimentos') },
      { tipo: 'juice',  etiqueta: marca('Bebida'),   plural: marca('Bebidas') },
      { tipo: 'bundle', etiqueta: marca('Paquete'),  plural: marca('Paquetes') },
    ],
    secciones: { ingredientes: true, tablaNutricional: true, sellos: true, contenidoNeto: true, advertencias: true },
    // Los sellos usan columnas con nombres heredados; el texto que ve el cliente es este
    sellos: {
      badge_cold_pressed:     marca('Hecho en casa'),
      badge_no_sugar:         marca('Sin azúcar añadida'),
      badge_no_preservatives: marca('Sin conservadores'),
    },
    ejemploContenido: '500 g',
    entregaSugerida: ['zonas', 'recoger'],
  },

  ropa: {
    nombre: 'ropa',
    etiqueta: marca('Ropa y accesorios'),
    tagline: marca('Ropa que te queda'),
    descripcion: marca('Prendas y accesorios con envío a todo el país o para recoger en tienda.'),
    categorias: [
      { name: marca('Mujer'),       color: '#BE185D' },
      { name: marca('Hombre'),      color: '#1D4ED8' },
      { name: marca('Infantil'),    color: '#059669' },
      { name: marca('Accesorios'),  color: '#374151' },
    ],
    nombreVariante: marca('Talla'),
    ejemploVariante: marca('Talla M'),
    tiposProducto: [
      { tipo: 'simple', etiqueta: marca('Prenda'),   plural: marca('Prendas') },
      { tipo: 'bundle', etiqueta: marca('Conjunto'), plural: marca('Conjuntos') },
    ],
    secciones: { ...SIN_SECCIONES, advertencias: true },
    sellos: {},
    ejemploContenido: '',
    entregaSugerida: ['envio', 'recoger'],
  },

  artesanias: {
    nombre: 'artesanias',
    etiqueta: marca('Artesanías y regalos'),
    tagline: marca('Hecho a mano'),
    descripcion: marca('Piezas hechas a mano por artesanos. Cada una es única.'),
    categorias: [
      { name: marca('Textiles'),  color: '#B45309' },
      { name: marca('Cerámica'),  color: '#9A3412' },
      { name: marca('Madera'),    color: '#78350F' },
      { name: marca('Regalos'),   color: '#6D28D9' },
    ],
    nombreVariante: marca('Modelo'),
    ejemploVariante: marca('Modelo único'),
    tiposProducto: [
      { tipo: 'simple', etiqueta: marca('Pieza'),   plural: marca('Piezas') },
      { tipo: 'bundle', etiqueta: marca('Paquete'), plural: marca('Paquetes') },
    ],
    secciones: { ...SIN_SECCIONES, advertencias: true },
    sellos: {},
    ejemploContenido: '',
    entregaSugerida: ['envio', 'recoger'],
  },

  abarrotes: {
    nombre: 'abarrotes',
    etiqueta: marca('Abarrotes y tienda de barrio'),
    tagline: marca('Tu tienda de la esquina, en línea'),
    descripcion: marca('Despensa, limpieza y antojos. Pide en línea y recoge o recibe en tu colonia.'),
    categorias: [
      { name: marca('Despensa'),  color: '#B45309' },
      { name: marca('Bebidas'),   color: '#0369A1' },
      { name: marca('Limpieza'),  color: '#0F766E' },
      { name: marca('Botanas'),   color: '#BE123C' },
    ],
    nombreVariante: marca('Presentación'),
    ejemploVariante: marca('Paquete 1 kg'),
    tiposProducto: [
      { tipo: 'simple', etiqueta: marca('Producto'), plural: marca('Productos') },
      { tipo: 'bundle', etiqueta: marca('Paquete'),  plural: marca('Paquetes') },
    ],
    secciones: { ingredientes: true, tablaNutricional: true, sellos: true, contenidoNeto: true, advertencias: true },
    sellos: {
      badge_no_sugar:         marca('Sin azúcar añadida'),
      badge_no_preservatives: marca('Sin conservadores'),
    },
    ejemploContenido: '1 kg',
    entregaSugerida: ['zonas', 'recoger'],
  },

  belleza: {
    nombre: 'belleza',
    etiqueta: marca('Belleza y cuidado personal'),
    tagline: marca('Cuidado personal a tu medida'),
    descripcion: marca('Productos de belleza y cuidado personal con envío a todo el país.'),
    categorias: [
      { name: marca('Piel'),     color: '#DB2777' },
      { name: marca('Cabello'),  color: '#7C3AED' },
      { name: marca('Maquillaje'), color: '#BE123C' },
      { name: marca('Kits'),     color: '#374151' },
    ],
    nombreVariante: marca('Presentación'),
    ejemploVariante: marca('Frasco 250 ml'),
    tiposProducto: [
      { tipo: 'simple', etiqueta: marca('Producto'), plural: marca('Productos') },
      { tipo: 'bundle', etiqueta: marca('Kit'),      plural: marca('Kits') },
    ],
    secciones: { ingredientes: true, tablaNutricional: false, sellos: true, contenidoNeto: true, advertencias: true },
    sellos: {
      badge_no_preservatives: marca('Sin conservadores'),
    },
    ejemploContenido: '250 ml',
    entregaSugerida: ['envio', 'recoger'],
  },
}

export function esNombreNicho(valor: unknown): valor is NombreNicho {
  return typeof valor === 'string' && (NOMBRES_NICHO as readonly string[]).includes(valor)
}

// Devuelve el preset del nicho. Si el valor está vacío o no existe, usa "generico".
export function presetNicho(nombre: string | null | undefined): PresetNicho {
  const limpio = String(nombre ?? '').trim().toLowerCase()
  return esNombreNicho(limpio) ? PRESETS_NICHO[limpio] : PRESETS_NICHO.generico
}

// Categoría que se guarda en products.objective para lo que no cabe en las del nicho
export const CATEGORIA_OTRO = marca('Otro')

// Cómo se lee una categoría en el idioma de la pantalla. En la base (y en los
// enlaces ?objective=) siempre va en español; si no es de fábrica, no se traduce.
const CATEGORIAS_DE_FABRICA = [CATEGORIA_OTRO, ...Object.values(PRESETS_NICHO).flatMap(p => p.categorias.map(c => c.name))]
export function etiquetaCategoria(t: Traductor['t'], categoria: string): string {
  return traducirSiEsDeFabrica(t, categoria, CATEGORIAS_DE_FABRICA)
}

// Etiqueta de un tipo de producto según el nicho (con respaldo genérico).
// Devuelve el texto en español: píntalo con t().
export function etiquetaTipoProducto(tipo: string, preset: PresetNicho): string {
  const delNicho = preset.tiposProducto.find(t => t.tipo === tipo)
  if (delNicho) return delNicho.etiqueta
  return ETIQUETA_TIPO_GENERICA[tipo as TipoProducto] ?? tipo
}

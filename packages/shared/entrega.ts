// ============================================================
// @tienda/shared/entrega: cómo recibe el cliente su pedido y cuánto cuesta.
//
// Regla que vive aquí:
//   * Hay tres modos de entrega:
//       zonas   → entrega a domicilio solo en las zonas dadas de alta en el panel
//                 (colonias). Sin costo extra.
//       recoger → el cliente recoge en la tienda. No pide dirección. Sin costo.
//       envio   → envío a todo el país con un costo fijo. Acepta cualquier
//                 código postal mexicano válido.
//   * Qué modos están activos lo decide la tienda (NEXT_PUBLIC_ENTREGA o el
//     nicho). El navegador solo PROPONE un modo: el checkout del servidor lo
//     vuelve a validar con resolverEntrega() y problemaDireccion().
//   * El costo de envío se suma al total DESPUÉS del descuento del cupón
//     (el cupón no descuenta el envío).
//
// La usan el checkout (storefront/app/actions/checkout.ts), el formulario
// del checkout y el detalle de pedido del panel.
// Si cambias esto, revisa docs/MAPA.md para ver a quién afecta.
// ============================================================

import { TRADUCTOR_BASE, marca, type Traductor } from './idiomas.ts'

export const MODOS_ENTREGA = ['zonas', 'recoger', 'envio'] as const
export type ModoEntrega = (typeof MODOS_ENTREGA)[number]

// Texto que ve el cliente y el staff para cada modo (se pinta con t())
export const ETIQUETA_MODO_ENTREGA: Record<ModoEntrega, string> = {
  zonas:   marca('Entrega a domicilio'),
  recoger: marca('Recoger en tienda'),
  envio:   marca('Envío a todo el país'),
}

export function esModoEntrega(valor: unknown): valor is ModoEntrega {
  return typeof valor === 'string' && (MODOS_ENTREGA as readonly string[]).includes(valor)
}

// Lee una lista como "zonas,recoger" (de una variable de entorno).
// Ignora espacios, mayúsculas, repetidos y valores desconocidos.
// Si no queda ningún modo válido, usa `porDefecto`.
// Ejemplo: parsearModosEntrega(' Recoger, envio,xyz ', ['zonas']) → ['recoger', 'envio']
export function parsearModosEntrega(
  texto: string | null | undefined,
  porDefecto: readonly ModoEntrega[],
): ModoEntrega[] {
  const modos: ModoEntrega[] = []
  for (const parte of String(texto ?? '').split(',')) {
    const modo = parte.trim().toLowerCase()
    if (esModoEntrega(modo) && !modos.includes(modo)) modos.push(modo)
  }
  return modos.length > 0 ? modos : [...porDefecto]
}

// Costo fijo del envío nacional, en centavos.
// Prioridad:
//   1. app_config.shipping_flat_cents (se cambia desde el panel, sin redeploy)
//   2. la variable NEXT_PUBLIC_COSTO_ENVIO, escrita en PESOS ("99" o "99.50")
//   3. 0 (envío gratis)
// Un valor negativo, vacío o que no es número se ignora y se pasa al siguiente.
export function costoEnvioCents(valorAppConfig: unknown, variablePesos: string | null | undefined): number {
  const desdeConfig = typeof valorAppConfig === 'string' ? Number(valorAppConfig) : valorAppConfig
  if (typeof desdeConfig === 'number' && Number.isFinite(desdeConfig) && desdeConfig >= 0) {
    return Math.round(desdeConfig)
  }
  const texto = String(variablePesos ?? '').trim()
  if (texto !== '') {
    const pesos = Number(texto)
    if (Number.isFinite(pesos) && pesos >= 0) return Math.round(pesos * 100)
  }
  return 0
}

// Código postal mexicano: 5 dígitos y no empieza con 00.
export function cpValido(cp: string | null | undefined): boolean {
  return /^(0[1-9]|[1-9]\d)\d{3}$/.test(String(cp ?? '').trim())
}

export type ResultadoEntrega =
  | { ok: true; modo: ModoEntrega; costoCents: number; pideDireccion: boolean; pideZona: boolean }
  | { ok: false; error: string }

// Decide si el modo que mandó el navegador se acepta y cuánto cuesta.
//   modoPedido      lo que eligió el cliente (no confiable)
//   modosActivos    los modos que la tienda tiene encendidos
//   costoEnvio      resultado de costoEnvioCents() (solo aplica a "envio")
//   traductor       idioma del mensaje de error (español si no se pasa)
export function resolverEntrega(
  modoPedido: unknown,
  modosActivos: readonly ModoEntrega[],
  costoEnvio: number,
  { t }: Traductor = TRADUCTOR_BASE,
): ResultadoEntrega {
  if (!esModoEntrega(modoPedido)) return { ok: false, error: t('Elige cómo quieres recibir tu pedido.') }
  if (!modosActivos.includes(modoPedido)) return { ok: false, error: t('Esa forma de entrega no está disponible.') }

  switch (modoPedido) {
    case 'zonas':
      return { ok: true, modo: 'zonas', costoCents: 0, pideDireccion: true, pideZona: true }
    case 'recoger':
      return { ok: true, modo: 'recoger', costoCents: 0, pideDireccion: false, pideZona: false }
    case 'envio':
      return { ok: true, modo: 'envio', costoCents: Math.max(0, Math.round(costoEnvio)), pideDireccion: true, pideZona: false }
  }
}

export interface DatosDireccion {
  calle?: string | null
  numeroExterior?: string | null
  colonia?: string | null
  cp?: string | null
  ciudad?: string | null
  estado?: string | null
}

// Revisa que la dirección tenga lo necesario para el modo elegido.
// Devuelve el mensaje del primer problema o null si está completa.
// (La zona de "zonas" se revisa aparte contra la base de datos.)
export function problemaDireccion(modo: ModoEntrega, d: DatosDireccion, { t }: Traductor = TRADUCTOR_BASE): string | null {
  if (modo === 'recoger') return null
  const lleno = (v: string | null | undefined) => String(v ?? '').trim().length > 0

  if (!lleno(d.calle))          return t('Dirección requerida.')
  if (!lleno(d.numeroExterior)) return t('Número exterior requerido.')
  if (!lleno(d.colonia))        return modo === 'zonas' ? t('Zona de entrega requerida.') : t('Colonia requerida.')
  if (!cpValido(d.cp))          return t('Código postal inválido (5 dígitos).')
  if (modo === 'envio') {
    if (!lleno(d.ciudad)) return t('Ciudad o municipio requerido.')
    if (!lleno(d.estado)) return t('Estado requerido.')
  }
  return null
}

// Total que paga el cliente: (subtotal - descuento, nunca menos de 0) + envío.
// Ejemplo: totalConEnvio(10000, 2000, 9900) → 17900
export function totalConEnvio(subtotalCents: number, descuentoCents: number, envioCents: number): number {
  return Math.max(0, subtotalCents - descuentoCents) + Math.max(0, envioCents)
}

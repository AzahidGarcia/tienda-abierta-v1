import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Utilidades SOLO de esta app (interfaz). Las reglas de negocio compartidas
// (dinero, cupones, estados de pedido, marca) viven en packages/shared.

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Returns the text color that contrasts well with a given hex background
export function contrastColor(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  // WCAG relative luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.55 ? '#111111' : '#FFFFFF'
}

// URL pública de un archivo de Supabase Storage.
// Se arma con NEXT_PUBLIC_SUPABASE_URL para no fijar ningún proyecto en el código.
export function storagePublicUrl(bucket: string, path: string): string {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, '')
  const safePath = path.split('/').map(encodeURIComponent).join('/')
  return `${base}/storage/v1/object/public/${bucket}/${safePath}`
}

// Lee un número guardado en app_config.value (JSONB).
// Acepta 15, "15" o el formato antiguo doblemente serializado "\"15\"".
export function configNumber(value: unknown, fallback: number): number {
  const text = String(value ?? '').replace(/"/g, '').trim()
  if (text === '') return fallback
  const n = Number(text)
  return Number.isFinite(n) ? n : fallback
}

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { siteConfig } from '@tienda/shared/site-config'

// Utilidades SOLO de esta app (interfaz). Las reglas de negocio compartidas
// (dinero, cupones, estados de pedido, marca) viven en packages/shared.

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// `locale` es el del traductor; la zona horaria siempre es la de la tienda.
export function formatDate(dateString: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
    // Siempre en la zona horaria de la tienda, no la del servidor
    timeZone: siteConfig.timeZone,
  }).format(new Date(dateString))
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

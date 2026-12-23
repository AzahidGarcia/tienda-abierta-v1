import { leerConfigAsistente } from '@tienda/shared/asistente'

// ============================================================
// Configuración del asistente de IA leída de las variables del servidor.
//
// Las reglas (qué proveedor, qué falta, cómo se arma cada petición) viven en
// packages/shared/asistente.ts. Aquí solo se leen las variables: cada una se
// escribe completa y ninguna es NEXT_PUBLIC_, así la llave (ASISTENTE_LLAVE)
// nunca se copia al código del navegador. Úsalo solo en el servidor (layouts,
// páginas o rutas de API), nunca en un componente 'use client'.
// Los valores posibles están en backoffice/.env.example.
// ============================================================

export function configAsistente() {
  return leerConfigAsistente({
    ASISTENTE_PROVEEDOR:  process.env.ASISTENTE_PROVEEDOR,
    ASISTENTE_MODELO:     process.env.ASISTENTE_MODELO,
    ASISTENTE_LLAVE:      process.env.ASISTENTE_LLAVE,
    ASISTENTE_URL:        process.env.ASISTENTE_URL,
    ASISTENTE_MAX_TOKENS: process.env.ASISTENTE_MAX_TOKENS,
  })
}

// Reglas de rutas compartidas por la tienda y el panel.

// Destino seguro después de un enlace de correo (confirmación, recuperación).
// Solo se aceptan rutas internas ("/algo"): nunca "//otro-sitio", "/\otro"
// ni URLs absolutas, para que estos enlaces no sirvan como redirección abierta.
export function safeNextPath(next: string | null | undefined, fallback: string): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback
  return next
}

// Tipos de enlace de correo que acepta /auth/confirm (plantillas con {{ .TokenHash }}).
// Ver docs/correos/ para las plantillas.
export const TIPOS_ENLACE_CORREO = ['signup', 'recovery', 'email_change', 'invite', 'magiclink', 'email'] as const
export type TipoEnlaceCorreo = (typeof TIPOS_ENLACE_CORREO)[number]

export function esTipoEnlaceCorreo(tipo: string | null | undefined): tipo is TipoEnlaceCorreo {
  return !!tipo && (TIPOS_ENLACE_CORREO as readonly string[]).includes(tipo)
}

// Contraseña mínima para clientes y staff (Supabase acepta 6; aquí pedimos 8).
export const LARGO_MINIMO_CONTRASENA = 8

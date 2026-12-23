// ============================================================
// Límite de uso sencillo, en memoria: "máximo N veces por minuto por llave".
//
// Ojo: la memoria es de cada proceso. En un hosting serverless (Vercel y
// similares) cada instancia lleva su propia cuenta, así que el límite real
// puede ser un poco mayor. Para un panel interno basta; si necesitas un
// límite exacto, guarda la cuenta en Redis o en la base.
// ============================================================

const cuentas = new Map<string, { veces: number; reinicio: number }>()

/** Devuelve true si todavía se permite; false si ya se pasó del límite. */
export function permitirUso(llave: string, maximo: number, ventanaMs = 60_000): boolean {
  const ahora = Date.now()

  // Limpieza ocasional para que el mapa no crezca sin fin
  if (cuentas.size > 1000) {
    for (const [k, v] of cuentas) if (ahora > v.reinicio) cuentas.delete(k)
  }

  const cuenta = cuentas.get(llave)
  if (!cuenta || ahora > cuenta.reinicio) {
    cuentas.set(llave, { veces: 1, reinicio: ahora + ventanaMs })
    return true
  }
  if (cuenta.veces >= maximo) return false
  cuenta.veces++
  return true
}

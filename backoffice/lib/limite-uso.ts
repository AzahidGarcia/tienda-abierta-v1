import { crearLimiteUso, LIMITES_ASISTENTE } from '@tienda/shared/asistente'

// ============================================================
// Límite de uso del asistente: máximo 20 mensajes por minuto por persona.
// La regla (y su prueba) vive en packages/shared/asistente.ts → crearLimiteUso;
// la ruta /api/asistente le pasa el user_id de la sesión como llave, así la
// cuenta de una persona nunca afecta a otra.
//
// Ojo: la memoria es de cada proceso. En un hosting serverless (Vercel y
// similares) cada instancia lleva su propia cuenta, así que el límite real
// puede ser un poco mayor. Para un panel interno basta; si necesitas un
// límite exacto, guarda la cuenta en Redis o en la base.
// ============================================================

export const permitirUsoAsistente = crearLimiteUso(LIMITES_ASISTENTE.mensajesPorMinuto)

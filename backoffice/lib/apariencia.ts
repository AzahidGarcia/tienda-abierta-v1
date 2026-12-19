// Lee la apariencia guardada en Panel → Apariencia (app_config, llave "apariencia").
// Solo corre en el servidor. Usa la llave pública (anon): la política
// config_public_read_safe_keys deja leer esta llave a cualquiera.
//
// La respuesta se guarda 10 segundos: un cambio en el panel se ve en la tienda
// a lo mucho 10 segundos después, sin consultar la base en cada visita.
// Si la base no responde, se usa el tema por defecto: la tienda nunca se cae por esto.
import { createClient } from '@supabase/supabase-js'
import { normalizarApariencia, type Apariencia } from '@tienda/shared/apariencia'

export async function leerApariencia(): Promise<Apariencia> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const llave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !llave) return normalizarApariencia(null)
  try {
    const db = createClient(url, llave, {
      auth: { persistSession: false },
      global: { fetch: (entrada, opciones) => fetch(entrada, { ...opciones, next: { revalidate: 10 } }) },
    })
    const { data } = await db.from('app_config').select('value').eq('key', 'apariencia').maybeSingle()
    return normalizarApariencia(data?.value)
  } catch {
    return normalizarApariencia(null)
  }
}

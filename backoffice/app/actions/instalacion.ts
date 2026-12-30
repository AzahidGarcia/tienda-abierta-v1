'use server'

import { createHash, timingSafeEqual } from 'node:crypto'
import { headers } from 'next/headers'
import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/server'
import { existeAdmin } from '@/lib/instalacion'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

// ============================================================
// Crear la PRIMERA cuenta de administración desde /instalar.
//
// Solo funciona si:
//   1. todavía no existe ninguna cuenta admin activa, y
//   2. la variable CLAVE_INSTALACION está definida en el panel y la persona
//      escribe exactamente esa clave.
// Después de crear la cuenta, el formulario desaparece para siempre (ya hay
// un admin). Las demás cuentas se crean desde Supabase (manual técnico 4.2).
// ============================================================

const LARGO_MINIMO = 12

// Los mensajes van marcados: se traducen al responder ({n} es LARGO_MINIMO).
const esquema = z.object({
  clave:      z.string().min(1, marca('Escribe la clave de instalación.')).max(200),
  nombre:     z.string().trim().min(2, marca('Escribe tu nombre.')).max(120),
  correo:     z.email(marca('Correo inválido.')).max(255),
  contrasena: z.string().min(LARGO_MINIMO, marca('La contraseña debe tener al menos {n} caracteres.')).max(200),
})

// Límite simple en memoria: 5 intentos por IP cada 15 minutos (mismo patrón
// que la vista previa de cupones de la tienda). Frena a quien intente adivinar
// la clave; en hosting con varias instancias cada una lleva su propia cuenta.
const intentos = new Map<string, { cuenta: number; reinicio: number }>()
function dentroDelLimite(ip: string): boolean {
  const ahora = Date.now()
  const registro = intentos.get(ip)
  if (!registro || ahora > registro.reinicio) {
    intentos.set(ip, { cuenta: 1, reinicio: ahora + 15 * 60_000 })
    return true
  }
  if (registro.cuenta >= 5) return false
  registro.cuenta++
  return true
}

// Compara en tiempo constante. Se comparan los hash (siempre de 32 bytes)
// para que el largo de la clave tampoco se pueda adivinar por el tiempo.
function claveCorrecta(escrita: string, real: string): boolean {
  const a = createHash('sha256').update(escrita, 'utf8').digest()
  const b = createHash('sha256').update(real, 'utf8').digest()
  return timingSafeEqual(a, b)
}

export type ResultadoPrimerAdmin = { ok: true } | { ok: false; error: string }

export async function crearPrimerAdmin(input: { clave: string; nombre: string; correo: string; contrasena: string }): Promise<ResultadoPrimerAdmin> {
  const { t } = await leerTraductor()
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'desconocida'
  if (!dentroDelLimite(ip)) return { ok: false, error: t('Demasiados intentos. Espera 15 minutos.') }

  const claveReal = String(process.env.CLAVE_INSTALACION ?? '').trim()
  if (!claveReal) {
    return { ok: false, error: t('Falta la variable CLAVE_INSTALACION en el hosting del panel. Defínela y vuelve a desplegar.') }
  }

  const datos = esquema.safeParse(input)
  if (!datos.success) return { ok: false, error: t(datos.error.issues[0]?.message ?? marca('Datos inválidos.'), { n: LARGO_MINIMO }) }
  if (!claveCorrecta(datos.data.clave.trim(), claveReal)) return { ok: false, error: t('La clave de instalación no coincide.') }

  // Se revisa otra vez justo antes de crear: si ya hay admin, no se permite
  const hayAdmin = await existeAdmin()
  if (hayAdmin === null) return { ok: false, error: t('No se pudo revisar la base de datos. Revisa la lista de verificación.') }
  if (hayAdmin) return { ok: false, error: t('Ya existe una cuenta de administración. Entra desde /login.') }

  const db = createServiceClient()

  // Usuario de Supabase Auth, ya confirmado (no espera correo)
  const { data: creado, error: errorUsuario } = await db.auth.admin.createUser({
    email: datos.data.correo,
    password: datos.data.contrasena,
    email_confirm: true,
    user_metadata: { full_name: datos.data.nombre },
  })
  if (errorUsuario || !creado.user) {
    console.error('[instalar] no se pudo crear el usuario', errorUsuario?.message)
    return { ok: false, error: t('No se pudo crear la cuenta. Si ese correo ya existe en Supabase, usa otro o agrégalo desde el manual técnico (sección 4.2).') }
  }

  // Su fila de staff con rol admin (igual que el INSERT del manual técnico 4.2)
  const { error: errorStaff } = await db.from('staff_profiles').insert({
    id: creado.user.id,
    full_name: datos.data.nombre,
    role: 'admin',
    is_active: true,
  })
  if (errorStaff) {
    console.error('[instalar] no se pudo crear el perfil de staff', errorStaff)
    // Para no dejar un usuario a medias, lo borramos
    await db.auth.admin.deleteUser(creado.user.id)
    return { ok: false, error: t('No se pudo terminar de crear la cuenta. Intenta de nuevo.') }
  }

  return { ok: true }
}

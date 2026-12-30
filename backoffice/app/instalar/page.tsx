import Link from 'next/link'
import { siteConfig } from '@tienda/shared/site-config'
import { createAuthClient } from '@/lib/supabase/server'
import { existeAdmin, revisarInstalacion, supabaseConfigurado, type EstadoPaso } from '@/lib/instalacion'
import { PrimerAdminForm } from '@/components/instalar/primer-admin-form'
import { SelectorIdioma } from '@tienda/shared/idiomas-react'
import { guardarIdioma } from '@/app/actions/idioma'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { conPartes } from '@tienda/shared/idiomas-partes'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Instalación'))
// Se revisa en cada visita (variables y base de datos pueden cambiar)
export const dynamic = 'force-dynamic'

// ============================================================
// /instalar: primera ejecución del panel (se abre sin sesión).
//
//   * Si NO hay ninguna cuenta admin: muestra la lista de verificación y el
//     formulario para crear la primera (protegido con CLAVE_INSTALACION).
//   * Si YA hay admin: sin sesión solo dice que el sistema está instalado;
//     con sesión de admin muestra la lista completa para revisar la configuración.
// La lista solo muestra sí/no y NOMBRES de variables, nunca sus valores.
// ============================================================

// ¿Quien abre la página tiene sesión de admin? (RLS deja leer el perfil propio)
async function esAdminConSesion(): Promise<boolean> {
  if (!supabaseConfigurado()) return false
  try {
    const auth = await createAuthClient()
    const { data: { user } } = await auth.auth.getUser()
    if (!user) return false
    const { data } = await auth
      .from('staff_profiles')
      .select('role')
      .eq('id', user.id)
      .eq('is_active', true)
      .maybeSingle()
    return data?.role === 'admin'
  } catch {
    return false
  }
}

const ICONO: Record<EstadoPaso, { simbolo: string; clase: string; texto: string }> = {
  ok:    { simbolo: '✓', clase: 'bg-green-100 text-green-700', texto: marca('Listo', 'instalación') },
  falta: { simbolo: '✗', clase: 'bg-red-100 text-red-700',     texto: marca('Falta', 'instalación') },
  aviso: { simbolo: '!', clase: 'bg-amber-100 text-amber-700', texto: marca('Revisar', 'instalación') },
}

export default async function InstalarPage() {
  const { t } = await leerTraductor()
  const hayAdmin = await existeAdmin()
  const verDetalle = !hayAdmin || await esAdminConSesion()

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <p className="text-sm text-gray-500">{siteConfig.name}</p>
          <h1 className="text-2xl font-bold text-gray-900">{t('Instalación')}</h1>
        </div>

        {!verDetalle ? (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <p className="font-semibold text-gray-900">{t('El sistema ya está instalado.')}</p>
            <p className="text-sm text-gray-500 mt-1">{t('Entra con una cuenta de administración para ver la lista de verificación.')}</p>
            <Link href="/login" className="inline-block mt-4 bg-brand-accent text-white px-4 py-2 rounded-lg text-sm font-semibold">{t('Entrar al panel')}</Link>
          </div>
        ) : (
          <>
            <ListaVerificacion hayAdmin={hayAdmin} />
            {hayAdmin === false && <PrimerAdminForm />}
            {hayAdmin && (
              <p className="text-sm text-gray-500">
                {conPartes(t('Ya hay una cuenta de administración. <1>Ir al panel</1>.'), {
                  1: texto => <Link href="/" className="underline">{texto}</Link>,
                })}
              </p>
            )}
          </>
        )}

        <SelectorIdioma guardar={guardarIdioma} className="text-xs text-gray-600 bg-white border border-gray-200 rounded-md px-2 py-1" />

        <p className="text-xs text-gray-400">
          {t('Guía paso a paso: docs/manual-tecnico.md, sección "Instalación guiada", en el repositorio del proyecto.')}
        </p>
      </div>
    </main>
  )
}

async function ListaVerificacion({ hayAdmin }: { hayAdmin: boolean | null }) {
  const { t } = await leerTraductor()
  const pasos = await revisarInstalacion(hayAdmin)
  return (
    <ul className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
      {pasos.map(paso => {
        const icono = ICONO[paso.estado]
        return (
          <li key={paso.titulo} className="flex items-start gap-3 p-4">
            <span className={`w-6 h-6 flex-shrink-0 rounded-full flex items-center justify-center text-sm font-bold ${icono.clase}`} aria-label={t(icono.texto, undefined, 'instalación')}>
              {icono.simbolo}
            </span>
            <div>
              <p className="font-medium text-gray-900">{paso.titulo}</p>
              <p className="text-sm text-gray-500">{paso.detalle}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

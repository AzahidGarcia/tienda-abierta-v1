import { requireStaff } from '@/lib/auth'
import { SettingsForm } from '@/components/settings/settings-form'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'
import { elegirIdioma } from '@tienda/shared/idiomas'

export default async function SettingsPage() {
  const { t } = await leerTraductor()
  // Verifica que sea staff ANTES de usar el cliente con service-role
  const { db: supabase, staff } = await requireStaff()

  // La configuración solo la puede ver y cambiar un administrador
  if (staff.role !== 'admin') {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('Configuración')}</h1>
        <p className="text-gray-500 text-sm">{t('Solo un administrador puede ver y cambiar la configuración.')}</p>
      </div>
    )
  }

  const [
    { data: config },
    { data: zones },
  ] = await Promise.all([
    supabase.from('app_config').select('key, value'),
    supabase.from('delivery_zones').select('*').order('colonia'),
  ])

  const configMap: Record<string, string> = {}
  ;(config ?? []).forEach(c => { configMap[c.key] = String(c.value).replace(/^"|"$/g, '') })

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('Configuración')}</h1>
        <p className="text-gray-500 text-sm">{t('Ajustes generales de la tienda.')}</p>
      </div>
      <SettingsForm config={configMap} zones={zones ?? []}
        idiomaInstalacion={elegirIdioma(process.env.IDIOMA_POR_DEFECTO)} />
    </div>
  )
}

import { requireAdmin } from '@/lib/auth'
import { normalizarApariencia } from '@tienda/shared/apariencia'
import { EditorApariencia } from '@/components/apariencia/editor-apariencia'
import { urlBaseSitio } from '@tienda/shared/pagos-config'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

// Panel → Apariencia: temas, colores, fuentes, esquinas y portada de la tienda.
// Solo administración (igual que Configuración).
export default async function AparienciaPage() {
  const { t } = await leerTraductor()
  const { db } = await requireAdmin()
  const { data } = await db.from('app_config').select('value').eq('key', 'apariencia').maybeSingle()

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('Apariencia')}</h1>
        <p className="text-gray-500 text-sm">
          {t('Elige cómo se ve tu tienda: un tema listo, tus colores, tus fuentes y el orden de la portada. No hace falta programar.')}
        </p>
      </div>
      <EditorApariencia inicial={normalizarApariencia(data?.value)} urlTienda={urlBaseSitio(process.env.NEXT_PUBLIC_SITE_URL)} />
    </div>
  )
}

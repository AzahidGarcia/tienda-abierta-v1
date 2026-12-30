'use client'

import { useState, useTransition } from 'react'
import { saveSettings, addDeliveryZone, removeDeliveryZone } from '@/app/actions/settings'
import type { Database } from '@tienda/shared/database.types'
import { siteConfig } from '@tienda/shared/site-config'
import { centsToPesos } from '@tienda/shared/dinero'
import { useIdioma } from '@tienda/shared/idiomas-react'
import { IDIOMAS } from '@tienda/shared/idiomas'
import { conPartes } from '@tienda/shared/idiomas-partes'

type Zone = Database['public']['Tables']['delivery_zones']['Row']

interface Props {
  config: Record<string, string>
  zones: Zone[]
  // Valor de la variable IDIOMA_POR_DEFECTO ya resuelto (es-MX si no hay)
  idiomaInstalacion: string
}

export function SettingsForm({ config, zones: initialZones, idiomaInstalacion }: Props) {
  const { t } = useIdioma()
  const [subscriptionDiscount, setSubscriptionDiscount] = useState(config['subscription_discount_percentage'] ?? '15')
  const [lowStockThreshold, setLowStockThreshold] = useState(config['low_stock_global_threshold'] ?? '5')
  // Costo del envío nacional en pesos. Vacío = usar la variable NEXT_PUBLIC_COSTO_ENVIO.
  const [shippingFlat, setShippingFlat] = useState(
    config['shipping_flat_cents'] !== undefined ? String(centsToPesos(Number(config['shipping_flat_cents']))) : '',
  )
  // Idioma general de la plataforma. Vacío = el de la instalación (IDIOMA_POR_DEFECTO).
  const [idiomaGeneral, setIdiomaGeneral] = useState(config['idioma_general'] ?? '')
  const usaEnvio = siteConfig.entrega.modos.includes('envio')
  const usaZonas = siteConfig.entrega.modos.includes('zonas')
  const [zones, setZones] = useState(initialZones)
  const [newColonia, setNewColonia] = useState('')
  const [newCp, setNewCp] = useState('')
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    startTransition(async () => {
      const result = await saveSettings({ subscriptionDiscount, lowStockThreshold, shippingFlat, idiomaGeneral })
      if (result?.error) { setError(result.error); return }
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    })
  }

  function handleAddZone() {
    if (!newColonia) return
    startTransition(async () => {
      const result = await addDeliveryZone(newColonia, newCp)
      if (result?.error) { setError(result.error); return }
      if (result?.zone) {
        setZones(z => [...z, result.zone!])
        setNewColonia('')
        setNewCp('')
      }
    })
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <h2 className="font-semibold text-gray-900">{t('Tienda')}</h2>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('Descuento para suscriptores (%)')}</label>
          <input type="number" min={0} max={100} value={subscriptionDiscount}
            onChange={e => setSubscriptionDiscount(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-accent"
          />
          <p className="text-xs text-gray-400 mt-1">{t('Los clientes suscritos reciben este porcentaje de descuento en cada pedido.')}</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('Umbral global de pocas existencias')}</label>
          <input type="number" min={0} value={lowStockThreshold}
            onChange={e => setLowStockThreshold(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-accent"
          />
          <p className="text-xs text-gray-400 mt-1">{t('Cuando el stock de un producto baje de este número, se mostrará una alerta.')}</p>
        </div>

        {usaEnvio && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('Costo del envío a todo el país (MXN)')}</label>
            <input type="number" min={0} step={0.01} value={shippingFlat}
              onChange={e => setShippingFlat(e.target.value)}
              placeholder={siteConfig.entrega.costoEnvioVariable || '0'}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-accent"
            />
            <p className="text-xs text-gray-400 mt-1">{t('Se suma al total cuando el cliente elige envío. Escribe 0 para envío gratis; déjalo vacío para usar la variable NEXT_PUBLIC_COSTO_ENVIO.')}</p>
          </div>
        )}

        <div>
          <label htmlFor="idioma-general" className="block text-sm font-medium text-gray-700 mb-1">{t('Idioma general de la plataforma')}</label>
          <select id="idioma-general" value={idiomaGeneral} onChange={e => setIdiomaGeneral(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-brand-accent">
            <option value="">{t('El de la instalación ({codigo})', { codigo: idiomaInstalacion })}</option>
            {/* Cada idioma con su nombre en su propio idioma, como en el selector */}
            {Object.entries(IDIOMAS).map(([codigo, nombre]) => (
              <option key={codigo} value={codigo} lang={codigo}>{nombre}</option>
            ))}
          </select>
          <p className="text-xs text-gray-400 mt-1">{t('Es el idioma de quien todavía no elige uno y el de los avisos de Slack. Cada persona puede cambiar el suyo con el selector de idioma.')}</p>
        </div>

        <div className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
          {conPartes(t('Las notificaciones de Slack se configuran con la variable de entorno <1>SLACK_WEBHOOK_URL</1> en el servidor (los secretos no se guardan en la base de datos).'), {
            1: texto => <code className="font-mono">{texto}</code>,
          })}
        </div>

        <div className="flex justify-between items-center pt-2">
          {saved && <span className="text-sm text-green-600 font-medium">{t('✓ Configuración guardada')}</span>}
          {error && <span className="text-sm text-red-600 font-medium">{error}</span>}
          <button type="submit" disabled={isPending}
            className="ml-auto bg-brand-accent text-white px-5 py-2 rounded-lg font-medium text-sm hover:bg-brand-accent/90 disabled:opacity-50 transition-colors">
            {isPending ? t('Guardando...') : t('Guardar configuración')}
          </button>
        </div>
      </form>

      {/* Zonas de entrega: solo si el modo "zonas" está activo (NEXT_PUBLIC_ENTREGA) */}
      {usaZonas && (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">{t('Zonas de entrega')}</h2>
        <p className="text-sm text-gray-500 mb-4">{t('Solo se entregan pedidos en estas zonas. Si una dirección no está en la lista, el checkout lo indicará.')}</p>

        <div className="flex gap-2 mb-4">
          <input type="text" value={newColonia} onChange={e => setNewColonia(e.target.value)}
            placeholder={t('Zona o colonia')} className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent" />
          <input type="text" value={newCp} onChange={e => setNewCp(e.target.value)}
            placeholder={t('CP (opcional)')} className="w-28 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent" />
          <button onClick={handleAddZone} disabled={!newColonia || isPending}
            className="bg-brand-accent text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-accent/90 disabled:opacity-50 transition-colors">
            {t('Agregar')}
          </button>
        </div>

        <div className="space-y-1 max-h-60 overflow-y-auto">
          {zones.filter(z => z.is_active).map(zone => (
            <div key={zone.id} className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-700">{zone.cp ? t('{zona} (CP {cp})', { zona: zone.colonia, cp: zone.cp }) : zone.colonia}</span>
              <button
                onClick={() => {
                  if (!confirm(t('¿Eliminar la zona "{zona}"?', { zona: zone.colonia }))) return
                  startTransition(async () => {
                    const result = await removeDeliveryZone(zone.id)
                    if (result?.error) { setError(result.error); return }
                    setZones(z => z.filter(z2 => z2.id !== zone.id))
                  })
                }}
                className="text-xs text-red-500 hover:text-red-700"
              >
                {t('Eliminar')}
              </button>
            </div>
          ))}
        </div>
      </div>
      )}
    </div>
  )
}

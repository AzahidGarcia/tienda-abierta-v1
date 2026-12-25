import { siteConfig, textosMarca } from '@tienda/shared/site-config'
import { revisarConfigPagos, NOMBRE_VISIBLE_PROVEEDOR } from '@tienda/shared/pagos-config'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { conPartes } from '@tienda/shared/idiomas-partes'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Aviso de privacidad'))

/**
 * Aviso de privacidad integral (LFPDPPP, arts. 15 a 17).
 *
 * PLANTILLA: los datos del negocio salen de las variables NEXT_PUBLIC_RAZON_SOCIAL,
 * NEXT_PUBLIC_DOMICILIO y NEXT_PUBLIC_CORREO_PRIVACIDAD (ver site-config.ts).
 * Antes de publicar, quien opera la tienda debe pedir a un abogado que lo
 * revise y ajustarlo a lo que realmente hace con los datos.
 */
export default async function AvisoDePrivacidadPage() {
  const { t } = await leerTraductor()
  const p = siteConfig.privacy
  const marcaTienda = textosMarca(t)
  // Si hay pago en línea, el aviso lo menciona (el proveedor procesa la tarjeta)
  const pagos = revisarConfigPagos(process.env)
  const proveedorPago = pagos.listo && pagos.proveedor !== 'desactivado' ? NOMBRE_VISIBLE_PROVEEDOR[pagos.proveedor] : null
  return (
    <main className="pt-28 pb-16 px-4">
      <article className="mx-auto max-w-3xl text-brand-ink leading-relaxed">
        {/* Aviso visible mientras no se hayan llenado los datos del negocio */}
        {p.esPlantilla && (
          <p role="note" className="mb-8 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {t('Este aviso es una plantilla. Quien opera la tienda debe llenar sus datos (NEXT_PUBLIC_RAZON_SOCIAL, NEXT_PUBLIC_DOMICILIO y NEXT_PUBLIC_CORREO_PRIVACIDAD) y pedir a un abogado que lo revise antes de vender.')}
          </p>
        )}
        <h1 className="text-3xl font-bold mb-2">{t('Aviso de privacidad')}</h1>
        <p className="text-sm text-gray-600 mb-10">{t('Última actualización: {fecha}', { fecha: p.lastUpdated })}</p>

        <h2 className="text-xl font-bold mt-8 mb-2">{t('Quién es responsable de tus datos')}</h2>
        <p>{t('{responsable}, con domicilio en {domicilio}, es responsable del uso y protección de tus datos personales.', { responsable: marcaTienda.razonSocial, domicilio: marcaTienda.domicilio })}</p>

        <h2 className="text-xl font-bold mt-8 mb-2">{t('Qué datos recabamos y para qué')}</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>{t('Nombre, correo y teléfono: para confirmar tu pedido y contactarte sobre el pago y la entrega.')}</li>
          <li>{t('Dirección de entrega y referencias: para llevar tu pedido.')}</li>
          <li>{t('Historial de pedidos y preferencias de tu cuenta: para mostrarte tus compras.')}</li>
        </ul>
        <p className="mt-2">{t('No recabamos datos personales sensibles.')}</p>

        <h2 className="text-xl font-bold mt-8 mb-2">{t('Con quién se comparten')}</h2>
        <p>
          {t('Con quien hace la entrega, solo lo necesario para llevar tu pedido. Usamos proveedores de tecnología que guardan la información por nuestra cuenta (base de datos, alojamiento y avisos internos de nuevos pedidos); algunos pueden estar fuera de México. No vendemos ni cedemos tus datos.')}
        </p>
        {proveedorPago && (
          <p className="mt-2">
            {t('Si pagas en línea, el pago lo procesa {proveedor} en su propia página: nosotros no recibimos ni guardamos los datos de tu tarjeta.', { proveedor: proveedorPago })}
          </p>
        )}

        <h2 className="text-xl font-bold mt-8 mb-2">{t('Tus derechos (ARCO)')}</h2>
        <p>
          {conPartes(
            t('Puedes pedir acceso a tus datos, corregirlos, cancelarlos u oponerte a su uso escribiendo a <1>{correo}</1>. Te respondemos en un máximo de 20 días hábiles.', { correo: p.contactEmail }),
            { 1: texto => <a className="text-brand-accent underline" href={`mailto:${p.contactEmail}`}>{texto}</a> },
          )}
        </p>

        <h2 className="text-xl font-bold mt-8 mb-2">{t('Cambios a este aviso')}</h2>
        <p>{t('Cualquier cambio se publicará en esta página con su fecha de actualización.')}</p>
      </article>
    </main>
  )
}

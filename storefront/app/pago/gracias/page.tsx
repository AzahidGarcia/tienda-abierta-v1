import Link from 'next/link'
import { siteConfig } from '@tienda/shared/site-config'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { conPartes } from '@tienda/shared/idiomas-partes'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Gracias por tu pago'))

// Página a la que regresa el cliente después de pagar en línea.
// OJO: llegar aquí NO prueba que se pagó (cualquiera puede abrir esta URL).
// El pago se confirma solo con el aviso del proveedor
// (app/api/pagos-en-linea/aviso), que marca el pedido como pagado.
export default async function PagoGraciasPage({ searchParams }: { searchParams: Promise<{ pedido?: string }> }) {
  const { t } = await leerTraductor()
  const { pedido } = await searchParams
  // Solo mostramos el número si tiene la forma de un número de pedido (PED-20261218-000123)
  const numero = pedido && /^[A-Z0-9-]{1,40}$/.test(pedido) ? pedido : null

  return (
    <main className="pt-28 pb-16 px-4 min-h-screen">
      <div className="max-w-lg mx-auto text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="font-display text-3xl text-brand-ink mb-3 font-semibold">{t('¡Gracias por tu compra!')}</h1>
        {numero && (
          <p className="text-gray-700 mb-2">
            {conPartes(t('Tu número de pedido es <1>{numero}</1>.', { numero }), {
              1: texto => <strong className="font-mono">{texto}</strong>,
            })}
          </p>
        )}
        <p className="text-gray-600 mb-6">
          {conPartes(
            t('Tu pago se confirmará en unos segundos. Si tienes cuenta, verás el estado del pago en <1>Mis pedidos</1>. Si tienes dudas, escríbenos a <2>{correo}</2>.', { correo: siteConfig.contactEmail }),
            {
              1: texto => <Link href="/account/orders" className="underline">{texto}</Link>,
              2: texto => <a href={`mailto:${siteConfig.contactEmail}`} className="underline">{texto}</a>,
            },
          )}
        </p>
        <Link href="/products" className="bg-brand-accent text-white px-6 py-3 rounded-tema font-semibold hover:bg-brand-accent/90 transition-colors">
          {t('Seguir comprando')}
        </Link>
      </div>
    </main>
  )
}

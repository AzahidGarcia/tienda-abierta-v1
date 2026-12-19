import type { Metadata } from 'next'
import Link from 'next/link'
import { siteConfig } from '@tienda/shared/site-config'

export const metadata: Metadata = { title: 'Pago no completado' }

// Página a la que regresa el cliente si cancela o falla el pago en línea.
// El pedido NO se pierde: queda pendiente y la tienda puede cobrarlo por fuera.
export default async function PagoCanceladoPage({ searchParams }: { searchParams: Promise<{ pedido?: string }> }) {
  const { pedido } = await searchParams
  const numero = pedido && /^[A-Z0-9-]{1,40}$/.test(pedido) ? pedido : null

  return (
    <main className="pt-28 pb-16 px-4 min-h-screen">
      <div className="max-w-lg mx-auto text-center">
        <h1 className="font-display text-3xl text-brand-ink mb-3 font-semibold">No se completó el pago</h1>
        <p className="text-gray-700 mb-2">
          {numero
            ? <>Tu pedido <strong className="font-mono">{numero}</strong> quedó registrado, pero todavía no está pagado.</>
            : <>Tu pedido quedó registrado, pero todavía no está pagado.</>}
        </p>
        <p className="text-gray-600 mb-6">
          No se hizo ningún cargo. Te contactaremos para completar el pago, o escríbenos a{' '}
          <a href={`mailto:${siteConfig.contactEmail}`} className="underline">{siteConfig.contactEmail}</a>.
        </p>
        <Link href="/products" className="bg-brand-accent text-white px-6 py-3 rounded-tema font-semibold hover:bg-brand-accent/90 transition-colors">
          Volver a la tienda
        </Link>
      </div>
    </main>
  )
}

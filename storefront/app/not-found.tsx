import Link from 'next/link'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Página no encontrada'))

// Página 404 de la tienda: sale con una dirección que no existe y cuando una
// página llama a notFound() (un producto o un pedido que no se encontró).
// Sin este archivo Next pinta su propia página, siempre en inglés.
// Es un componente de servidor: Next la manda con cada ruta, así que no lleva nada interactivo.
export default async function NoEncontrada() {
  const { t } = await leerTraductor()
  return (
    <main className="pt-28 pb-16 px-4 min-h-screen">
      <div className="max-w-lg mx-auto text-center">
        <p className="text-sm font-semibold tracking-widest text-brand-accent mb-2">404</p>
        <h1 className="font-display text-3xl text-brand-ink mb-3 font-semibold">{t('Página no encontrada')}</h1>
        <p className="text-brand-subtle mb-6">{t('Esta página no existe o ya no está disponible.')}</p>
        <Link href="/products" className="inline-block bg-brand-accent text-white px-6 py-3 rounded-tema font-semibold hover:bg-brand-accent/90 transition-colors">
          {t('Ver productos')}
        </Link>
      </div>
    </main>
  )
}

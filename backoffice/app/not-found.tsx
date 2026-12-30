import Link from 'next/link'
import { Marca } from '@/components/marca/marca'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Página no encontrada'))

// Página 404 del panel: sale con una dirección que no existe y cuando una
// pantalla llama a notFound() (un pedido, producto o cupón que no se encontró).
// Sin este archivo Next pinta su propia página, siempre en inglés.
// Mismo marco que la pantalla de entrada; el enlace lleva al inicio del panel
// (si no hay sesión, proxy.ts manda a /login).
export default async function NoEncontrada() {
  const { t } = await leerTraductor()
  return (
    <main className="min-h-screen bg-brand-fondo flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white border border-brand-muted rounded-tema shadow-sm p-6 sm:p-8 text-center">
        <Marca tamano="lg" />
        <h1 className="text-xl font-semibold text-brand-ink mt-6 mb-2">{t('Página no encontrada')}</h1>
        <p className="text-sm text-brand-subtle mb-6">{t('Esta página no existe o ya no está disponible.')}</p>
        <Link href="/" className="inline-block bg-brand-accent hover:bg-brand-accent/90 text-white font-semibold px-4 py-2.5 rounded-md transition-colors">
          {t('Volver al panel')}
        </Link>
      </div>
    </main>
  )
}

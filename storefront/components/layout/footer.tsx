import Link from 'next/link'
import { siteConfig, textosMarca } from '@tienda/shared/site-config'
import { etiquetaCategoria } from '@tienda/shared/nichos'
import { Marca } from '@/components/marca/marca'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'
import { SelectorIdioma } from '@tienda/shared/idiomas-react'
import { guardarIdioma } from '@/app/actions/idioma'

// Enlace a los paquetes solo si el nicho los ofrece (packages/shared/nichos.ts)
const paquetes = siteConfig.nicho.tiposProducto.find(t => t.tipo === 'bundle')

export async function Footer() {
  const { t } = await leerTraductor()
  const { eslogan, ciudad } = textosMarca(t)
  return (
    <footer className="bg-white border-t border-brand-muted text-brand-ink py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div className="col-span-2 md:col-span-1">
            <span className="block mb-3"><Marca /></span>
            <p className="text-sm text-brand-subtle leading-relaxed">{eslogan}</p>
            <a href={`mailto:${siteConfig.contactEmail}`} className="text-sm text-brand-subtle hover:text-brand-accent transition-colors">
              {siteConfig.contactEmail}
            </a>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-ink mb-3">{t('Tienda')}</p>
            <div className="space-y-2">
              <Link href="/products" className="block text-sm text-brand-subtle hover:text-brand-accent transition-colors">{t('Todos los productos')}</Link>
              {paquetes && (
                <Link href="/products?type=bundle" className="block text-sm text-brand-subtle hover:text-brand-accent transition-colors">{t(paquetes.plural)}</Link>
              )}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-ink mb-3">{t('Categorías')}</p>
            <div className="space-y-2">
              {siteConfig.categories.map(cat => (
                <Link key={cat.name} href={`/products?objective=${encodeURIComponent(cat.name)}`} className="block text-sm text-brand-subtle hover:text-brand-accent transition-colors">{etiquetaCategoria(t, cat.name)}</Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-ink mb-3">{t('Cuenta')}</p>
            <div className="space-y-2">
              <Link href="/account" className="block text-sm text-brand-subtle hover:text-brand-accent transition-colors">{t('Mi cuenta')}</Link>
              <Link href="/account/orders" className="block text-sm text-brand-subtle hover:text-brand-accent transition-colors">{t('Mis pedidos')}</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-brand-muted pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          {/* El texto secundario de cada tema cumple el contraste mínimo (4.5:1) sobre blanco */}
          <p className="text-xs text-brand-subtle">© {new Date().getFullYear()} {siteConfig.name}. {ciudad}.</p>
          <SelectorIdioma guardar={guardarIdioma} className="text-xs text-brand-subtle bg-white border border-brand-muted rounded-md px-2 py-1 focus:outline-none focus:border-brand-ink" />
          <Link href="/aviso-de-privacidad" className="text-xs text-brand-subtle underline hover:text-brand-accent">
            {t('Aviso de privacidad')}
          </Link>
        </div>
      </div>
    </footer>
  )
}

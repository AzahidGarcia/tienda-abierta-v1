import { createClient } from '@/lib/supabase/server'
import { HeroSection } from '@/components/home/hero-section'
import { ObjectivesSection } from '@/components/home/objectives-section'
import { ProductGrid, type GridProduct } from '@/components/products/product-grid'
import { Store } from 'lucide-react'
import { leerApariencia } from '@/lib/apariencia'
import { siteConfig, textosMarca } from '@tienda/shared/site-config'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'
import { marca, traducirSiEsDeFabrica } from '@tienda/shared/idiomas'

// Textos que la instalación deja escritos en cms_content (migración 001). Mientras
// nadie los cambie en Panel → Contenido se traducen; lo que escriba el negocio, no.
const TEXTOS_DE_FABRICA = [marca('Ver productos'), marca('Acerca de nosotros'), marca('Escribe aquí la historia de tu tienda.')]

export default async function HomePage() {
  const { t } = await leerTraductor()
  const supabase = await createClient()

  const [{ data: products }, { data: cms }, apariencia] = await Promise.all([
    supabase
      .from('products')
      .select(`
        id, name, slug, product_type, objective, accent_hex, icon_name,
        tagline, functional_dose_label, badge_cold_pressed, badge_no_sugar, badge_no_preservatives,
        product_variants(id, price_cents, name, is_active,
          inventory(quantity, low_stock_threshold, auto_hide_when_empty)
        ),
        product_images(storage_path, alt_text, is_primary)
      `)
      .eq('is_active', true)
      .order('sort_order'),
    supabase
      .from('cms_content')
      .select('key, body, image_path')
      .in('key', ['home_hero_headline', 'home_hero_subline', 'home_hero_cta', 'home_hero_image', 'about_headline', 'about_body']),
    leerApariencia(),
  ])

  const { eslogan, descripcion } = textosMarca(t)
  const cmsMap: Record<string, string> = {}
  ;(cms ?? []).forEach(c => { cmsMap[c.key] = traducirSiEsDeFabrica(t, c.body ?? '', TEXTOS_DE_FABRICA) })

  // Cada sección de la portada. El orden y cuáles se ven se eligen en
  // Panel → Apariencia → "Secciones de la portada".
  const secciones = {
    hero: (
      <HeroSection
        headline={cmsMap['home_hero_headline'] || eslogan}
        subline={cmsMap['home_hero_subline'] || descripcion}
        cta={cmsMap['home_hero_cta'] || t('Ver productos')}
        heroBgImage={cmsMap['home_hero_image']}
      />
    ),
    categorias: <ObjectivesSection />,
    productos: (
      <section id="productos" className="py-16 md:py-20 px-4 max-w-7xl mx-auto">
        <div className="mb-10">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-accent mb-2">{t('Catálogo')}</p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-brand-ink">{t('Productos')}</h2>
        </div>
        <ProductGrid products={(products ?? []) as GridProduct[]} columnas={apariencia.columnas} />
      </section>
    ),
    nosotros: (
      <section className="px-4 pb-16 md:pb-24">
        <div className="max-w-5xl mx-auto bg-white border border-brand-muted rounded-tema p-8 md:p-12 flex flex-col md:flex-row gap-8 md:gap-12 items-start">
          <span className="w-14 h-14 flex-shrink-0 rounded-tema bg-brand-accent/10 text-brand-accent flex items-center justify-center" aria-hidden>
            <Store size={26} />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-accent mb-3">{t('Sobre {tienda}', { tienda: siteConfig.name })}</p>
            {/* Título y texto se editan en el panel: Contenido → "Acerca de nosotros" */}
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-brand-ink mb-4">
              {cmsMap['about_headline'] || t('Acerca de nosotros')}
            </h2>
            <p className="text-brand-subtle max-w-2xl leading-relaxed">
              {cmsMap['about_body'] || descripcion}
            </p>
          </div>
        </div>
      </section>
    ),
  }

  return (
    <main className="pt-16">
      {apariencia.portada
        .filter(s => s.visible)
        .map(s => <div key={s.id} data-seccion={s.id}>{secciones[s.id]}</div>)}
    </main>
  )
}

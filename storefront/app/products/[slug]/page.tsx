import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { storagePublicUrl, configNumber } from '@/lib/utils'
import { ShoppingBag } from 'lucide-react'
import { siteConfig } from '@tienda/shared/site-config'
import { etiquetaTipoProducto, type ColumnaSello } from '@tienda/shared/nichos'
import { AddToCartSection } from '@/components/products/add-to-cart-section'
import type { Metadata } from 'next'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { t } = await leerTraductor()
  // En Next 15+ `params` llega como Promise: hay que esperarlo.
  const { slug } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('products').select('name, tagline').eq('slug', slug).single()
  if (!data) return { title: t('Producto no encontrado') }
  return { title: `${data.name} — ${data.tagline ?? siteConfig.name}` }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { t, locale } = await leerTraductor()
  const { slug } = await params
  const supabase = await createClient()

  const { data: product } = await supabase
    .from('products')
    .select(`
      *,
      product_variants(*, inventory(*)),
      product_images(*),
      reviews(id, author_name, rating, body, is_published, created_at)
    `)
    .eq('slug', slug)
    .eq('is_active', true)
    .single()

  if (!product) notFound()

  // Descuento de suscripción (solo se usa si la función está activada en site-config)
  let subDiscount = 0
  if (siteConfig.features.subscriptions) {
    const { data: configRow } = await supabase
      .from('app_config')
      .select('value')
      .eq('key', 'subscription_discount_percentage')
      .maybeSingle()
    subDiscount = Math.min(100, Math.max(0, configNumber(configRow?.value, 0)))
  }

  const images = [...(product.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order)
  const primaryImage = images.find(i => i.is_primary) ?? images[0]
  // RLS ya solo devuelve reseñas publicadas; el filtro es una segunda defensa
  const reviews = (product.reviews ?? []).filter(r => r.is_published)
  const avgRating = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : null

  // Un decimal, con el separador del idioma (4.5 o 4,5)
  const promedio = avgRating !== null
    ? new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(avgRating)
    : null

  // Qué secciones se muestran depende del nicho (packages/shared/nichos.ts).
  // Si el nicho no usa una sección, se oculta aunque la columna tenga datos.
  const { secciones, sellos } = siteConfig.nicho
  const nutrition = secciones.tablaNutricional ? (product.nutrition_table ?? {}) as Record<string, number> : {}
  const warnings = secciones.advertencias ? (product.warnings ?? []) as string[] : []
  const ingredientes = secciones.ingredientes ? (product.ingredients_list ?? []) as string[] : []
  const sellosActivos = secciones.sellos
    ? (Object.keys(sellos) as ColumnaSello[]).filter(col => product[col]).map(col => t(sellos[col]!))
    : []

  return (
    <main className="pt-20 min-h-screen">
      {/* Encabezado: foto (o fondo suave con el color del producto) y datos principales */}
      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12 grid md:grid-cols-2 gap-8 md:gap-14 items-start">
        <div
          className="rounded-tema overflow-hidden aspect-square border border-brand-ink/5 flex items-center justify-center"
          style={{ background: `linear-gradient(160deg, ${product.accent_hex}1F, ${product.accent_hex}40)` }}
        >
          {primaryImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={storagePublicUrl('products', primaryImage.storage_path)}
              alt={primaryImage.alt_text ?? product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="w-24 h-24 rounded-full bg-white/70 flex items-center justify-center shadow-sm" style={{ color: product.accent_hex }}>
              <ShoppingBag size={40} aria-hidden />
            </span>
          )}
        </div>

        <div>
          {/* Tipo y contenido */}
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-accent mb-3">
            {t(etiquetaTipoProducto(product.product_type, siteConfig.nicho))}
            {secciones.contenidoNeto && product.net_content ? ` · ${product.net_content}` : ''}
          </p>

          <h1 className="font-display text-4xl md:text-5xl font-semibold text-brand-ink leading-[1.05] mb-3">
            {product.name}
          </h1>
          {product.tagline && <p className="text-brand-subtle text-lg mb-4">{product.tagline}</p>}

          {/* Ingredientes en corto (solo nichos con ingredientes) */}
          {secciones.ingredientes && product.ingredients_combo && (
            <p className="text-brand-ink font-medium mb-3">{product.ingredients_combo}</p>
          )}

          {/* Ingrediente destacado */}
          {secciones.ingredientes && product.functional_dose_label && (
            <p className="inline-block bg-brand-accent/10 text-brand-accent font-semibold px-3 py-1.5 rounded-tema mb-4">
              {product.functional_dose_label}
            </p>
          )}

          {/* Sellos: el texto de cada uno lo define el nicho */}
          {sellosActivos.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {sellosActivos.map(label => <Badge key={label} label={label} />)}
            </div>
          )}

          {/* Precio, cantidad y botón */}
          <div className="border-t border-brand-muted pt-6">
            <AddToCartSection product={product} subscriptionDiscount={subDiscount} />
          </div>

          {/* Advertencias */}
          {warnings.map((w: string, i: number) => (
            <p key={i} className="mt-4 text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-tema px-3 py-2">{w}</p>
          ))}
        </div>
      </div>

      {/* Details */}
      <div className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-2 gap-10 border-t border-brand-muted">
        {/* Left: about + usage */}
        <div className="space-y-8">
          {product.description && (
            <div>
              <SectionTitle>{t('Acerca de este producto')}</SectionTitle>
              <p className="text-brand-subtle leading-relaxed">{product.description}</p>
            </div>
          )}

          {product.usage_instructions && (
            <div>
              <SectionTitle>{t('Modo de uso y cuidados')}</SectionTitle>
              <p className="text-brand-subtle leading-relaxed">{product.usage_instructions}</p>
            </div>
          )}

          {/* Lista de ingredientes */}
          {ingredientes.length > 0 && (
            <div>
              {/* En cosméticos otros idiomas usan otra palabra (de: Inhaltsstoffe, no Zutaten) */}
              <SectionTitle>{siteConfig.nicho.nombre === 'belleza' ? t('Ingredientes', undefined, 'belleza') : t('Ingredientes')}</SectionTitle>
              <p className="text-brand-subtle text-sm">{ingredientes.join(', ')}.</p>
            </div>
          )}
        </div>

        {/* Right: nutrition table */}
        {Object.keys(nutrition).length > 0 && (
          <div>
            <SectionTitle>{t('Información nutrimental')}</SectionTitle>
            <div className="border border-brand-muted rounded-tema overflow-hidden bg-white">
              <div className="bg-brand-muted/60 text-brand-ink px-4 py-2">
                <p className="font-display text-lg font-semibold">{t('Datos nutrimentales')}</p>
                {product.net_content && <p className="text-xs text-brand-subtle">{t('Porción: {contenido}', { contenido: product.net_content })}</p>}
              </div>
              <div className="divide-y divide-brand-muted">
                {Object.entries(nutrition).map(([key, val]) => (
                  <div key={key} className="flex justify-between px-4 py-2 text-sm">
                    <span className="capitalize text-gray-700">{t(NUTR_LABELS[key] ?? key)}</span>
                    <span className="font-bold">{val} {NUTR_UNITS[key] ?? 'g'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Reviews */}
      {reviews.length > 0 && (
        <div className="bg-brand-muted/50 py-12 px-4">
          <div className="max-w-6xl mx-auto">
            <SectionTitle>{t('Reseñas · {promedio} ★', { promedio: promedio ?? '' })}</SectionTitle>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              {reviews.map(r => (
                <div key={r.id} className="bg-white rounded-tema p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <Stars rating={r.rating} color="rgb(var(--color-accent))" />
                    <p className="font-bold text-sm text-brand-ink">{r.author_name}</p>
                  </div>
                  {r.body && <p className="text-sm text-brand-subtle leading-relaxed">{r.body}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

function Badge({ label }: { label: string }) {
  return (
    <span className="text-xs font-semibold px-3 py-1 rounded-full border border-brand-ink/15 text-brand-ink bg-white">
      {label}
    </span>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="font-display text-2xl text-brand-ink mb-3 font-semibold">{children}</h2>
}

function Stars({ rating, color }: { rating: number; color: string }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(s => (
        <svg key={s} width="14" height="14" viewBox="0 0 24 24" fill={s <= rating ? color : 'rgb(var(--color-muted))'}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  )
}

const NUTR_LABELS: Record<string, string> = {
  calories: marca('Calorías'), protein: marca('Proteína'), fat: marca('Grasa total'),
  carbs: marca('Carbohidratos'), sugar: marca('Azúcares'), sodium: marca('Sodio'), fiber: marca('Fibra'),
}
const NUTR_UNITS: Record<string, string> = {
  calories: 'kcal', sodium: 'mg',
}

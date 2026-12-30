'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { siteConfig } from '@tienda/shared/site-config'
import { etiquetaCategoria } from '@tienda/shared/nichos'
import { useIdioma } from '@tienda/shared/idiomas-react'

interface Props {
  headline: string
  subline: string
  cta: string
  heroBgImage?: string
}

// Portada principal. Colores, fuentes y esquinas salen de Panel → Apariencia;
// título, texto, botón e imagen salen de Panel → Contenido.
export function HeroSection({ headline, subline, cta, heroBgImage }: Props) {
  const { t } = useIdioma()
  const categorias = siteConfig.categories.slice(0, 4)

  return (
    <section className="relative overflow-hidden bg-brand-fondo">
      {/* Luz suave de fondo con el color de acento */}
      <div aria-hidden className="pointer-events-none absolute -top-32 -right-32 w-[36rem] h-[36rem] rounded-full bg-brand-accent/10 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">
        {/* Texto */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-brand-accent mb-5">
            <span className="w-6 h-px bg-brand-accent" aria-hidden />
            {siteConfig.name}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-brand-ink leading-[1.05] mb-6">
            {headline}
          </h1>
          <p className="text-brand-subtle text-lg max-w-xl mb-8 leading-relaxed">{subline}</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 bg-brand-accent text-white font-semibold px-7 py-3.5 rounded-tema hover:bg-brand-accent/90 transition-colors"
            >
              {cta} <ArrowRight size={18} aria-hidden />
            </Link>
            <Link
              href="#categorias"
              className="inline-flex items-center justify-center border border-brand-ink/15 text-brand-ink font-semibold px-7 py-3.5 rounded-tema hover:border-brand-ink/40 hover:bg-white/60 transition-colors"
            >
              {t('Ver categorías')}
            </Link>
          </div>
        </motion.div>

        {/* Imagen de la portada (si hay) o un mosaico con las categorías */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
          {heroBgImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={heroBgImage} alt="" className="w-full aspect-[4/3] object-cover rounded-tema shadow-xl" />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4" aria-hidden>
              {categorias.map((cat, i) => (
                <div
                  key={cat.name}
                  className={`rounded-tema p-5 flex flex-col justify-end shadow-sm border border-brand-ink/5 ${i % 3 === 0 ? 'aspect-[4/5]' : 'aspect-square'}`}
                  style={{ background: `linear-gradient(160deg, ${cat.color}22, ${cat.color}44)` }}
                >
                  <span className="w-8 h-8 rounded-full mb-3" style={{ backgroundColor: cat.color }} />
                  <span className="font-display text-lg sm:text-xl font-semibold text-brand-ink">{etiquetaCategoria(t, cat.name)}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  )
}

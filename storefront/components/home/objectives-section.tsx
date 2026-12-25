'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { siteConfig } from '@tienda/shared/site-config'
import { etiquetaCategoria } from '@tienda/shared/nichos'
import { useIdioma } from '@tienda/shared/idiomas-react'

// Tarjetas de categorías de la portada. Las categorías se definen en
// packages/shared/nichos.ts y deben coincidir con la columna products.objective.
export function ObjectivesSection() {
  const { t } = useIdioma()
  return (
    <section id="categorias" className="py-16 md:py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-accent mb-2">{t('Categorías')}</p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-brand-ink">{t('Explora por categoría')}</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {siteConfig.categories.map((cat, i) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
            >
              <Link
                href={`/products?objective=${encodeURIComponent(cat.name)}`}
                className="group flex flex-col justify-between min-h-[140px] p-5 rounded-tema bg-white border border-brand-muted hover:border-brand-accent/40 hover:shadow-md transition-all"
              >
                <span className="w-10 h-10 rounded-full" style={{ background: `linear-gradient(135deg, ${cat.color}, ${cat.color}99)` }} aria-hidden />
                <span className="flex items-end justify-between gap-2 mt-6">
                  <span className="font-display text-xl md:text-2xl font-semibold text-brand-ink">{etiquetaCategoria(t, cat.name)}</span>
                  <ArrowUpRight size={18} className="text-brand-subtle group-hover:text-brand-accent transition-colors" aria-hidden />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

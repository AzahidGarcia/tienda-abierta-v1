import type { Metadata } from 'next'
import './globals.css'
import { SmoothScroll } from '@/components/providers/smooth-scroll'
import { CartProvider } from '@/components/providers/cart-provider'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { siteConfig, textosMarca } from '@tienda/shared/site-config'
import { cssApariencia } from '@tienda/shared/apariencia'
import { clasesFuentes } from '@/lib/fuentes'
import { leerApariencia } from '@/lib/apariencia'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'
import { catalogoDe } from '@tienda/shared/idiomas-catalogos'
import { ProveedorIdioma } from '@tienda/shared/idiomas-react'


export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await leerTraductor()
  const { eslogan, descripcion } = textosMarca(t)
  return {
    title: { default: `${siteConfig.name} — ${eslogan}`, template: `%s | ${siteConfig.name}` },
    description: descripcion,
    openGraph: {
      siteName: siteConfig.name,
      locale: locale.replace('-', '_'),   // Open Graph lo pide como es_MX
    },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { idioma, locale } = await leerTraductor()
  // Colores, fuentes y esquinas elegidos en Panel → Apariencia
  const apariencia = await leerApariencia()
  return (
    // data-scroll-behavior="smooth": desde Next 16 hay que pedirlo para que, al
    // cambiar de página, el salto arriba sea instantáneo pese al scroll suave.
    <html lang={locale} className={clasesFuentes} data-scroll-behavior="smooth">
      <head>
        {/* El texto sale de normalizarApariencia(): solo colores #RRGGBB y valores fijos */}
        <style dangerouslySetInnerHTML={{ __html: cssApariencia(apariencia) }} />
      </head>
      <body className="font-sans antialiased bg-brand-fondo text-brand-ink">
        {/* Al navegador solo le llega el catálogo del idioma elegido */}
        <ProveedorIdioma idioma={idioma} catalogo={catalogoDe(idioma)}>
          <CartProvider>
            <SmoothScroll>
              <Header />
              {children}
              <Footer />
            </SmoothScroll>
          </CartProvider>
        </ProveedorIdioma>
      </body>
    </html>
  )
}

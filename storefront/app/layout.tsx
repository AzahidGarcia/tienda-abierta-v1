import type { Metadata } from 'next'
import './globals.css'
import { SmoothScroll } from '@/components/providers/smooth-scroll'
import { CartProvider } from '@/components/providers/cart-provider'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { siteConfig } from '@tienda/shared/site-config'
import { cssApariencia } from '@tienda/shared/apariencia'
import { clasesFuentes } from '@/lib/fuentes'
import { leerApariencia } from '@/lib/apariencia'


export const metadata: Metadata = {
  title: { default: `${siteConfig.name} — ${siteConfig.tagline}`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: {
    siteName: siteConfig.name,
    locale: siteConfig.locale,
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Colores, fuentes y esquinas elegidos en Panel → Apariencia
  const apariencia = await leerApariencia()
  return (
    // data-scroll-behavior="smooth": desde Next 16 hay que pedirlo para que, al
    // cambiar de página, el salto arriba sea instantáneo pese al scroll suave.
    <html lang="es-MX" className={clasesFuentes} data-scroll-behavior="smooth">
      <head>
        {/* El texto sale de normalizarApariencia(): solo colores #RRGGBB y valores fijos */}
        <style dangerouslySetInnerHTML={{ __html: cssApariencia(apariencia) }} />
      </head>
      <body className="font-sans antialiased bg-brand-fondo text-brand-ink">
        <CartProvider>
          <SmoothScroll>
            <Header />
            {children}
            <Footer />
          </SmoothScroll>
        </CartProvider>
      </body>
    </html>
  )
}

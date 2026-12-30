import type { Metadata } from 'next'
import './globals.css'
import { siteConfig } from '@tienda/shared/site-config'
import { cssApariencia } from '@tienda/shared/apariencia'
import { clasesFuentes } from '@/lib/fuentes'
import { leerApariencia } from '@/lib/apariencia'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'
import { catalogoDe } from '@tienda/shared/idiomas-catalogos'
import { ProveedorIdioma } from '@tienda/shared/idiomas-react'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await leerTraductor()
  return {
    title: t('{tienda} — Panel de gestión', { tienda: siteConfig.name }),
    description: t('Panel de administración de {tienda}', { tienda: siteConfig.name }),
    robots: { index: false, follow: false },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { idioma, locale } = await leerTraductor()
  // El panel usa el mismo acento y las mismas fuentes que la tienda (Panel → Apariencia)
  const apariencia = await leerApariencia()
  return (
    <html lang={locale} className={clasesFuentes}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: cssApariencia(apariencia) }} />
      </head>
      <body className="font-sans antialiased">
        {/* Al navegador solo le llega el catálogo del idioma elegido */}
        <ProveedorIdioma idioma={idioma} catalogo={catalogoDe(idioma)}>{children}</ProveedorIdioma>
      </body>
    </html>
  )
}

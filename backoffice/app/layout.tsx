import type { Metadata } from 'next'
import './globals.css'
import { siteConfig } from '@tienda/shared/site-config'
import { cssApariencia } from '@tienda/shared/apariencia'
import { clasesFuentes } from '@/lib/fuentes'
import { leerApariencia } from '@/lib/apariencia'

export const metadata: Metadata = {
  title: `${siteConfig.name} — Panel de gestión`,
  description: `Panel de administración de ${siteConfig.name}`,
  robots: { index: false, follow: false },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // El panel usa el mismo acento y las mismas fuentes que la tienda (Panel → Apariencia)
  const apariencia = await leerApariencia()
  return (
    <html lang="es-MX" className={clasesFuentes}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: cssApariencia(apariencia) }} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}

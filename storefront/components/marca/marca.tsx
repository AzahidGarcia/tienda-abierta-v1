// Marca de la tienda: un sello con la inicial y el nombre corto.
// Toma el color de acento y la fuente de títulos de la apariencia elegida
// en el panel, así que cambia sola con el tema. Si tienes un logo propio,
// reemplaza este componente por una <img> con tu archivo.
import { siteConfig } from '@tienda/shared/site-config'

export function Marca({ tamano = 'md', claro = false }: { tamano?: 'sm' | 'md' | 'lg'; claro?: boolean }) {
  const sello = { sm: 'w-7 h-7 text-sm', md: 'w-8 h-8 text-base', lg: 'w-10 h-10 text-lg' }[tamano]
  const texto = { sm: 'text-base', md: 'text-xl', lg: 'text-2xl' }[tamano]
  return (
    <span className="inline-flex items-center gap-2.5">
      <span aria-hidden className={`${sello} rounded-[calc(var(--radio)*0.6)] bg-brand-accent text-white font-display font-semibold flex items-center justify-center shadow-sm`}>
        {siteConfig.shortName.charAt(0)}
      </span>
      <span className={`font-display ${texto} font-semibold ${claro ? 'text-white' : 'text-brand-ink'}`}>{siteConfig.shortName}</span>
    </span>
  )
}

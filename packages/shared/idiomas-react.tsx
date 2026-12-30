'use client'

// ============================================================
// @tienda/shared/idiomas-react — el traductor en componentes 'use client'.
//
//   <ProveedorIdioma>  va en el layout de cada app con el idioma y el catálogo
//                      que leyó el servidor.
//   useIdioma()        const { t, tn, locale } = useIdioma()
//   <SelectorIdioma>   el menú para cambiar de idioma.
// ============================================================

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import {
  COOKIE_IDIOMA, IDIOMAS, TRADUCTOR_BASE, crearTraductor,
  type Catalogo, type Idioma, type Traductor,
} from './idiomas.ts'

const ContextoIdioma = createContext<Traductor>(TRADUCTOR_BASE)

export function ProveedorIdioma({ idioma, catalogo, children }: { idioma: Idioma; catalogo: Catalogo; children: ReactNode }) {
  const traductor = useMemo(() => crearTraductor(idioma, catalogo), [idioma, catalogo])
  return <ContextoIdioma.Provider value={traductor}>{children}</ContextoIdioma.Provider>
}

export function useIdioma(): Traductor {
  return useContext(ContextoIdioma)
}

const UN_ANO_EN_SEGUNDOS = 60 * 60 * 24 * 365

// Guarda la elección en este navegador (la lee leerTraductor en el servidor).
function guardarIdioma(idioma: string) {
  const segura = window.location.protocol === 'https:' ? '; secure' : ''
  document.cookie = `${COOKIE_IDIOMA}=${idioma}; path=/; max-age=${UN_ANO_EN_SEGUNDOS}; samesite=lax${segura}`
}

// Las clases las pone cada app: Tailwind solo revisa los archivos de las apps.
export function SelectorIdioma({ className }: { className?: string }) {
  const router = useRouter()
  const { idioma, t } = useIdioma()

  function cambiar(nuevo: string) {
    guardarIdioma(nuevo)
    // Vuelve a pintar la página en el nuevo idioma sin perder lo que se estaba escribiendo
    router.refresh()
  }

  return (
    <select aria-label={t('Idioma')} value={idioma} onChange={e => cambiar(e.target.value)} className={className}>
      {Object.entries(IDIOMAS).map(([codigo, nombre]) => (
        <option key={codigo} value={codigo} lang={codigo}>{nombre}</option>
      ))}
      {/* Modo de prueba: solo existe en desarrollo (ver pseudotraducir en idiomas.ts) */}
      {process.env.NODE_ENV !== 'production' && <option value="pseudo">Pseudo (prueba)</option>}
    </select>
  )
}

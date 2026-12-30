'use client'

// ============================================================
// @tienda/shared/idiomas-react — el traductor en componentes 'use client'.
//
//   <ProveedorIdioma>  va en el layout de cada app con el idioma y el catálogo
//                      que leyó el servidor.
//   useIdioma()        const { t, tn, locale } = useIdioma()
//   <SelectorIdioma>   el menú para cambiar de idioma.
// ============================================================

import { createContext, useContext, useMemo, useTransition, type ReactNode } from 'react'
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

// Guarda la elección solo en este navegador (la lee leerTraductor en el servidor).
// Respaldo para cuando la app no pasa `guardar`.
function guardarEnNavegador(idioma: string) {
  const segura = window.location.protocol === 'https:' ? '; secure' : ''
  document.cookie = `${COOKIE_IDIOMA}=${idioma}; path=/; max-age=${UN_ANO_EN_SEGUNDOS}; samesite=lax${segura}`
}

interface PropsSelector {
  // Las clases las pone cada app: Tailwind solo revisa los archivos de las apps.
  className?: string
  /**
   * Server action de la app (app/actions/idioma.ts → guardarIdioma): pone la
   * cookie desde el servidor y, si hay sesión, guarda el idioma en la cuenta
   * para que la persona lo vea igual en cualquier dispositivo.
   */
  guardar?: (idioma: string) => Promise<unknown>
}

export function SelectorIdioma({ className, guardar }: PropsSelector) {
  const router = useRouter()
  const { idioma, t } = useIdioma()
  const [guardando, iniciar] = useTransition()

  function cambiar(nuevo: string) {
    iniciar(async () => {
      if (guardar) {
        // Si el servidor falla, al menos se queda en este navegador
        try { await guardar(nuevo) } catch { guardarEnNavegador(nuevo) }
      } else {
        guardarEnNavegador(nuevo)
      }
      // Vuelve a pintar la página en el nuevo idioma sin perder lo que se estaba escribiendo
      router.refresh()
    })
  }

  return (
    <select aria-label={t('Idioma')} value={idioma} onChange={e => cambiar(e.target.value)} disabled={guardando} className={className}>
      {Object.entries(IDIOMAS).map(([codigo, nombre]) => (
        <option key={codigo} value={codigo} lang={codigo}>{nombre}</option>
      ))}
      {/* Modo de prueba: solo existe en desarrollo (ver pseudotraducir en idiomas.ts) */}
      {process.env.NODE_ENV !== 'production' && <option value="pseudo">Pseudo (prueba)</option>}
    </select>
  )
}

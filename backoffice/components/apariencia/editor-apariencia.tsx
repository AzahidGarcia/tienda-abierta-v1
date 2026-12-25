'use client'

// Editor de apariencia (Panel → Apariencia).
// A la izquierda se eligen tema, colores, fuentes, forma y portada; a la
// derecha se ve una vista previa de la tienda con esos cambios, antes de
// guardar. Al guardar, la tienda se actualiza en unos segundos.
// Las reglas (temas, fuentes, validación) viven en packages/shared/apariencia.ts.

import { useId, useMemo, useState, useTransition } from 'react'
import { ArrowDown, ArrowUp, Check, ExternalLink, AlertTriangle, ShoppingBag } from 'lucide-react'
import {
  TEMAS, FUENTES, FUENTE_IDS, SECCIONES_PORTADA, APARIENCIA_POR_DEFECTO,
  variablesApariencia, contraste,
  type Apariencia, type FuenteId, type Esquinas, type Columnas,
} from '@tienda/shared/apariencia'
import { siteConfig, textosMarca } from '@tienda/shared/site-config'
import { formatCurrency } from '@tienda/shared/dinero'
import { etiquetaCategoria } from '@tienda/shared/nichos'
import { guardarApariencia } from '@/app/actions/apariencia'
import { useIdioma } from '@tienda/shared/idiomas-react'
import { conPartes } from '@tienda/shared/idiomas-partes'
import { marca } from '@tienda/shared/idiomas'

const COLORES: { clave: keyof Apariencia['colores']; etiqueta: string; ayuda: string }[] = [
  { clave: 'acento', etiqueta: marca('Acento', 'color'), ayuda: marca('Botones, enlaces y detalles') },
  { clave: 'texto', etiqueta: marca('Texto', 'color'), ayuda: marca('Títulos y texto principal') },
  { clave: 'fondo', etiqueta: marca('Fondo', 'color'), ayuda: marca('Fondo de las páginas') },
  { clave: 'suave', etiqueta: marca('Bordes', 'color'), ayuda: marca('Líneas y fondos suaves') },
  { clave: 'secundario', etiqueta: marca('Texto secundario', 'color'), ayuda: marca('Descripciones y notas') },
]

const ESQUINAS: { valor: Esquinas; etiqueta: string }[] = [
  { valor: 'rectas', etiqueta: marca('Rectas', 'esquinas') },
  { valor: 'suaves', etiqueta: marca('Suaves', 'esquinas') },
  { valor: 'redondas', etiqueta: marca('Redondas', 'esquinas') },
]

const HEX = /^#[0-9a-fA-F]{6}$/

export function EditorApariencia({ inicial, urlTienda }: { inicial: Apariencia; urlTienda: string | null }) {
  const { t } = useIdioma()
  const [guardada, setGuardada] = useState(inicial)
  const [a, setA] = useState(inicial)
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null)
  const [guardando, startTransition] = useTransition()
  const cambios = JSON.stringify(a) !== JSON.stringify(guardada)

  // Avisos de legibilidad (WCAG AA pide 4.5 a 1 para texto normal)
  const avisos = useMemo(() => {
    const lista: string[] = []
    if (contraste(a.colores.texto, a.colores.fondo) < 4.5) lista.push(t('El texto se lee poco sobre el fondo. Usa un texto más oscuro o un fondo más claro.'))
    if (contraste('#FFFFFF', a.colores.acento) < 4.5) lista.push(t('El texto blanco de los botones se lee poco sobre el acento. Usa un acento más oscuro.'))
    if (contraste(a.colores.secundario, '#FFFFFF') < 4.5) lista.push(t('El texto secundario se lee poco. Usa un tono más oscuro.'))
    return lista
  }, [a.colores, t])

  function cambiar(parcial: Partial<Apariencia>) {
    setMensaje(null)
    setA(prev => ({ ...prev, ...parcial }))
  }

  function aplicarTema(id: string) {
    const tema = TEMAS.find(t => t.id === id)
    // El tema cambia colores, fuentes y forma; la portada se queda como está
    if (tema) cambiar({ ...tema.apariencia, portada: a.portada })
  }

  function cambiarColor(clave: keyof Apariencia['colores'], valor: string) {
    cambiar({ colores: { ...a.colores, [clave]: valor } })
  }

  function moverSeccion(indice: number, paso: -1 | 1) {
    const portada = [...a.portada]
    const destino = indice + paso
    if (destino < 0 || destino >= portada.length) return
    ;[portada[indice], portada[destino]] = [portada[destino], portada[indice]]
    cambiar({ portada })
  }

  function guardar() {
    if (Object.values(a.colores).some(c => !HEX.test(c))) {
      setMensaje({ tipo: 'error', texto: t('Revisa los colores: cada uno debe tener la forma #RRGGBB.') })
      return
    }
    startTransition(async () => {
      const res = await guardarApariencia(a)
      if ('error' in res) {
        setMensaje({ tipo: 'error', texto: res.error ?? t('No se pudo guardar.') })
      } else {
        setGuardada(res.apariencia)
        setA(res.apariencia)
        setMensaje({ tipo: 'ok', texto: t('Apariencia guardada. La tienda se actualiza en unos segundos.') })
      }
    })
  }

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-6 items-start">
      {/* ── Controles ─────────────────────────────────────── */}
      <div className="space-y-5 min-w-0">
        <Tarjeta titulo={t('Tema')} ayuda={t('Un punto de partida completo. Después puedes ajustar cada detalle.')}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TEMAS.map(tema => {
              const activo = a.tema === tema.id
              return (
                <button
                  key={tema.id} type="button" onClick={() => aplicarTema(tema.id)} aria-pressed={activo}
                  className={`text-left rounded-lg border p-3 transition-colors ${activo ? 'border-brand-accent ring-1 ring-brand-accent bg-brand-accent/5' : 'border-gray-200 hover:border-gray-400'}`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-gray-900" style={{ fontFamily: `var(${FUENTES[tema.apariencia.fuentes.titulos].variable})` }}>
                      {t(tema.nombre)}
                    </span>
                    {activo && <Check size={16} className="text-brand-accent" aria-hidden />}
                  </span>
                  <span className="flex gap-1 my-2" aria-hidden>
                    {Object.values(tema.apariencia.colores).map((c, i) => (
                      <span key={i} className="w-5 h-5 rounded-full border border-black/10" style={{ backgroundColor: c }} />
                    ))}
                  </span>
                  <span className="block text-xs text-gray-500">{t(tema.descripcion)}</span>
                </button>
              )
            })}
          </div>
        </Tarjeta>

        <Tarjeta titulo={t('Colores')} ayuda={t('Toca el cuadro para elegir un color, o escribe el código (#RRGGBB).')}>
          <div className="space-y-3">
            {COLORES.map(({ clave, etiqueta, ayuda }) => (
              <div key={clave} className="flex items-center gap-3">
                <input
                  type="color" value={HEX.test(a.colores[clave]) ? a.colores[clave] : '#000000'}
                  onChange={e => cambiarColor(clave, e.target.value.toUpperCase())}
                  aria-label={t('Color: {etiqueta}', { etiqueta: t(etiqueta, undefined, 'color') })}
                  className="w-10 h-10 rounded-md border border-gray-200 cursor-pointer bg-white p-0.5 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <label htmlFor={`hex-${clave}`} className="block text-sm font-medium text-gray-900">{t(etiqueta, undefined, 'color')}</label>
                  <p className="text-xs text-gray-500">{t(ayuda)}</p>
                </div>
                <input
                  id={`hex-${clave}`} value={a.colores[clave]} maxLength={7} spellCheck={false}
                  onChange={e => cambiarColor(clave, e.target.value.trim())}
                  className={`w-24 px-2 py-1.5 border rounded-md text-sm font-mono uppercase ${HEX.test(a.colores[clave]) ? 'border-gray-300' : 'border-red-400 bg-red-50'}`}
                />
              </div>
            ))}
          </div>
          {avisos.length > 0 && (
            <ul className="mt-4 space-y-2" aria-live="polite">
              {avisos.map(aviso => (
                <li key={aviso} className="flex gap-2 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
                  <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" aria-hidden /> {aviso}
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>

        <Tarjeta titulo={t('Tipografía')} ayuda={t('Cada fuente se muestra con su propio estilo.')}>
          <div className="grid sm:grid-cols-2 gap-4">
            <SelectorFuente etiqueta={t('Fuente de títulos')} valor={a.fuentes.titulos} onChange={titulos => cambiar({ fuentes: { ...a.fuentes, titulos } })} />
            <SelectorFuente etiqueta={t('Fuente del texto')} valor={a.fuentes.texto} onChange={texto => cambiar({ fuentes: { ...a.fuentes, texto } })} />
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-gray-900">
            <input type="checkbox" checked={a.titulosMayusculas} onChange={e => cambiar({ titulosMayusculas: e.target.checked })} className="w-4 h-4 accent-brand-accent" />
            {t('Títulos en mayúsculas')}
          </label>
        </Tarjeta>

        <Tarjeta titulo={t('Forma y catálogo')}>
          <fieldset>
            <legend className="text-sm font-medium text-gray-900 mb-2">{t('Esquinas de botones y tarjetas')}</legend>
            <div className="flex flex-wrap gap-2">
              {ESQUINAS.map(({ valor, etiqueta }) => (
                <label key={valor} className={`flex items-center gap-2 px-3 py-2 border text-sm cursor-pointer ${a.esquinas === valor ? 'border-brand-accent bg-brand-accent/5' : 'border-gray-200'}`}
                  style={{ borderRadius: valor === 'rectas' ? 4 : valor === 'suaves' ? 10 : 20 }}>
                  <input type="radio" name="esquinas" value={valor} checked={a.esquinas === valor} onChange={() => cambiar({ esquinas: valor })} className="accent-brand-accent" />
                  {t(etiqueta, undefined, 'esquinas')}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-4">
            <label htmlFor="columnas" className="block text-sm font-medium text-gray-900 mb-1">{t('Productos por fila en computadora')}</label>
            <select id="columnas" value={a.columnas} onChange={e => cambiar({ columnas: Number(e.target.value) as Columnas })}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm bg-white">
              <option value={2}>{t('2 por fila (tarjetas grandes)')}</option>
              <option value={3}>{t('3 por fila')}</option>
              <option value={4}>{t('4 por fila (más productos a la vista)')}</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">{t('En celular siempre se ven 2 por fila.')}</p>
          </div>
        </Tarjeta>

        <Tarjeta titulo={t('Secciones de la portada')} ayuda={t('Cambia el orden con las flechas y oculta las que no uses.')}>
          <ol className="space-y-2">
            {a.portada.map((s, i) => (
              <li key={s.id} className="flex items-center gap-2 border border-gray-200 rounded-md px-3 py-2 bg-white">
                <span className="w-6 text-xs text-gray-400 tabular-nums">{i + 1}.</span>
                <label className="flex-1 flex items-center gap-2 text-sm text-gray-900 min-w-0">
                  <input type="checkbox" checked={s.visible} className="w-4 h-4 accent-brand-accent flex-shrink-0"
                    onChange={e => cambiar({ portada: a.portada.map(x => x.id === s.id ? { ...x, visible: e.target.checked } : x) })}
                    aria-label={t('Mostrar {seccion}', { seccion: t(SECCIONES_PORTADA[s.id]) })} />
                  <span className={`truncate ${s.visible ? '' : 'text-gray-400 line-through'}`}>{t(SECCIONES_PORTADA[s.id])}</span>
                </label>
                <button type="button" onClick={() => moverSeccion(i, -1)} disabled={i === 0} aria-label={t('Subir {seccion}', { seccion: t(SECCIONES_PORTADA[s.id]) })}
                  className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100 disabled:opacity-30"><ArrowUp size={16} /></button>
                <button type="button" onClick={() => moverSeccion(i, 1)} disabled={i === a.portada.length - 1} aria-label={t('Bajar {seccion}', { seccion: t(SECCIONES_PORTADA[s.id]) })}
                  className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100 disabled:opacity-30"><ArrowDown size={16} /></button>
              </li>
            ))}
          </ol>
        </Tarjeta>

        {/* Acciones */}
        <div className="sticky bottom-0 z-10 -mx-4 sm:mx-0 bg-white/95 backdrop-blur border-t sm:border border-gray-200 sm:rounded-lg px-4 py-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={guardar} disabled={guardando || !cambios}
            className="bg-brand-accent text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-brand-accent/90 disabled:opacity-50">
            {guardando ? t('Guardando…') : t('Guardar cambios')}
          </button>
          <button type="button" onClick={() => { setA(guardada); setMensaje(null) }} disabled={!cambios || guardando}
            className="px-3 py-2 rounded-md text-sm text-gray-700 border border-gray-300 hover:bg-gray-50 disabled:opacity-50">
            {t('Deshacer cambios')}
          </button>
          <button type="button" onClick={() => cambiar({ ...APARIENCIA_POR_DEFECTO })} disabled={guardando}
            className="px-3 py-2 rounded-md text-sm text-gray-700 hover:bg-gray-100">
            {t('Volver al tema original')}
          </button>
          {urlTienda && (
            <a href={urlTienda} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center gap-1 text-sm text-brand-accent hover:underline">
              {t('Ver tienda')} <ExternalLink size={14} aria-hidden />
            </a>
          )}
          {mensaje && (
            <p role={mensaje.tipo === 'error' ? 'alert' : 'status'} className={`w-full text-sm ${mensaje.tipo === 'ok' ? 'text-green-700' : 'text-red-700'}`}>
              {mensaje.texto}
            </p>
          )}
        </div>
      </div>

      {/* ── Vista previa ──────────────────────────────────── */}
      <div className="lg:sticky lg:top-6 min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
          {cambios
            ? conPartes(t('Vista previa <1>· sin guardar</1>'), { 1: texto => <span className="normal-case font-normal">{texto}</span> })
            : t('Vista previa')}
        </p>
        <VistaPrevia a={a} />
      </div>
    </div>
  )
}

function Tarjeta({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children: React.ReactNode }) {
  return (
    <section className="bg-white border border-gray-200 rounded-lg p-4 sm:p-5">
      <h2 className="font-semibold text-gray-900">{titulo}</h2>
      {ayuda && <p className="text-xs text-gray-500 mt-0.5 mb-4">{ayuda}</p>}
      {!ayuda && <div className="mb-4" />}
      {children}
    </section>
  )
}

function SelectorFuente({ etiqueta, valor, onChange }: { etiqueta: string; valor: FuenteId; onChange: (f: FuenteId) => void }) {
  const { t } = useIdioma()
  const id = useId()   // no depende del texto, que cambia con el idioma
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-900 mb-1">{etiqueta}</label>
      <select id={id} value={valor} onChange={e => onChange(e.target.value as FuenteId)}
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white">
        {FUENTE_IDS.map(f => <option key={f} value={f}>{FUENTES[f].nombre} · {t(FUENTES[f].estilo)}</option>)}
      </select>
      <p className="mt-2 text-2xl text-gray-900 truncate" style={{ fontFamily: `var(${FUENTES[valor].variable})` }} aria-hidden>
        Aa Bb 123
      </p>
    </div>
  )
}

// Mini tienda con las variables del tema aplicadas solo a este recuadro.
function VistaPrevia({ a }: { a: Apariencia }) {
  const { t, locale } = useIdioma()
  const { eslogan, descripcion } = textosMarca(t)
  const categorias = siteConfig.categories.slice(0, 4)
  const productos = [t('Producto uno'), t('Producto dos'), t('Producto tres'), t('Producto cuatro')].slice(0, Math.max(2, a.columnas))
  const columnas = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' }[a.columnas]

  const bloques: Record<Apariencia['portada'][number]['id'], React.ReactNode> = {
    hero: (
      <div className="px-5 py-8">
        <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-brand-accent mb-2">{eslogan}</p>
        <p className="font-display text-3xl font-semibold leading-tight text-brand-ink mb-2">{eslogan}</p>
        <p className="text-sm text-brand-subtle mb-4">{descripcion}</p>
        <div className="flex gap-2">
          <span className="bg-brand-accent text-white text-xs font-semibold px-4 py-2 rounded-tema">{t('Ver productos')}</span>
          <span className="border border-brand-ink/20 text-brand-ink text-xs font-semibold px-4 py-2 rounded-tema">{t('Ver categorías')}</span>
        </div>
      </div>
    ),
    categorias: (
      <div className="px-5 py-5">
        <p className="font-display text-lg font-semibold text-brand-ink mb-3">{t('Explora por categoría')}</p>
        <div className="grid grid-cols-4 gap-2">
          {categorias.map(c => (
            <div key={c.name} className="bg-white border border-brand-muted rounded-tema p-2">
              <span className="block w-4 h-4 rounded-full mb-3" style={{ backgroundColor: c.color }} />
              <span className="font-display text-xs font-semibold text-brand-ink">{etiquetaCategoria(t, c.name)}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    productos: (
      <div className="px-5 py-5">
        <p className="font-display text-lg font-semibold text-brand-ink mb-3">{t('Productos')}</p>
        <div className={`grid ${columnas} gap-2`}>
          {productos.map(p => (
            <div key={p}>
              <div className="aspect-[4/5] rounded-tema bg-brand-accent/10 flex items-center justify-center text-brand-accent mb-1.5">
                <ShoppingBag size={18} aria-hidden />
              </div>
              <p className="font-display text-xs font-semibold text-brand-ink truncate">{p}</p>
              <p className="text-[11px] text-brand-subtle">{formatCurrency(12000, locale)}</p>
            </div>
          ))}
        </div>
      </div>
    ),
    nosotros: (
      <div className="px-5 py-5">
        <div className="bg-white border border-brand-muted rounded-tema p-4">
          <p className="font-display text-lg font-semibold text-brand-ink mb-1">{t('Acerca de nosotros')}</p>
          <p className="text-xs text-brand-subtle">{descripcion}</p>
        </div>
      </div>
    ),
  }

  return (
    <div
      data-testid="vista-previa"
      className="rounded-lg border border-gray-200 overflow-hidden shadow-sm bg-brand-fondo text-brand-ink font-sans"
      style={variablesApariencia(a) as React.CSSProperties}
    >
      <div className="flex items-center justify-between px-5 py-3 border-b border-brand-muted bg-brand-fondo">
        <span className="inline-flex items-center gap-2">
          <span className="w-6 h-6 rounded-[calc(var(--radio)*0.6)] bg-brand-accent text-white font-display text-xs font-semibold flex items-center justify-center">
            {siteConfig.shortName.charAt(0)}
          </span>
          <span className="font-display text-sm font-semibold">{siteConfig.shortName}</span>
        </span>
        <span className="hidden sm:flex gap-4 text-xs text-brand-ink"><span>{t('Productos')}</span><span>{t('Categorías')}</span></span>
      </div>
      {a.portada.filter(s => s.visible).map(s => <div key={s.id}>{bloques[s.id]}</div>)}
      {a.portada.every(s => !s.visible) && (
        <p className="px-5 py-10 text-sm text-brand-subtle text-center">{t('La portada no tiene secciones visibles.')}</p>
      )}
    </div>
  )
}

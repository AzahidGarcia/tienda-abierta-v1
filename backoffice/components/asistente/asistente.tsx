'use client'

import * as React from 'react'
import { usePathname } from 'next/navigation'
import { Sparkles, X, Send, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAPACIDADES_ASISTENTE, LIMITES_ASISTENTE, type MensajeChat } from '@tienda/shared/asistente'
import { useIdioma } from '@tienda/shared/idiomas-react'
import { conPartes } from '@tienda/shared/idiomas-partes'
import { marca } from '@tienda/shared/idiomas'

// ============================================================
// Asistente de IA del panel: botón flotante abajo a la derecha y un panel
// lateral (en celular ocupa toda la pantalla).
//
// Lo que se escribe se manda a /api/asistente, que le pregunta al proveedor
// configurado en el servidor. Aquí no hay llaves ni datos de la base: el
// componente solo recibe si está activo y qué aviso mostrar.
// La conversación vive solo en la memoria de esta pestaña (no se guarda).
//
// Se monta en app/(dashboard)/layout.tsx.
// ============================================================

interface AsistenteProps {
  // true si el servidor tiene un proveedor listo (ASISTENTE_PROVEEDOR y demás)
  activo: boolean
  // true si lo escrito se queda en el servidor de la organización (modelo local o demo)
  local: boolean
  // Solo para administración cuando no está activo: qué falta configurar
  problema: string
}

// Preguntas de ejemplo para la conversación vacía
const SUGERENCIAS = [
  marca('¿Cómo cambio el estado de un pedido?'),
  marca('¿Qué significa «Pendiente»?'),
  marca('Ayúdame a redactar la descripción de un producto'),
]

export function Asistente({ activo, local, problema }: AsistenteProps) {
  const { t } = useIdioma()
  const ruta = usePathname()
  const [abierto, setAbierto] = React.useState(false)
  const [mensajes, setMensajes] = React.useState<MensajeChat[]>([])
  const [texto, setTexto] = React.useState('')
  const [pensando, setPensando] = React.useState(false)
  const [error, setError] = React.useState('')

  const campoRef = React.useRef<HTMLTextAreaElement>(null)
  const finalRef = React.useRef<HTMLDivElement>(null)

  // Al abrir, el cursor va al campo de texto
  React.useEffect(() => {
    if (abierto) campoRef.current?.focus()
  }, [abierto])

  // Siempre se ve el último mensaje
  React.useEffect(() => {
    finalRef.current?.scrollIntoView({ block: 'end' })
  }, [mensajes, pensando])

  async function enviar(pregunta: string) {
    const limpia = pregunta.trim()
    if (!limpia || pensando || !activo) return

    const conPregunta: MensajeChat[] = [...mensajes, { rol: 'usuario', texto: limpia.slice(0, LIMITES_ASISTENTE.textoMax) }]
    setMensajes(conPregunta)
    setTexto('')
    setError('')
    setPensando(true)

    try {
      const res = await fetch('/api/asistente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // La API acepta hasta 20 mensajes de hasta 2000 caracteres:
          // se mandan los últimos y se recortan las respuestas largas.
          mensajes: conPregunta.slice(-LIMITES_ASISTENTE.mensajesMax)
            .map(m => ({ rol: m.rol, texto: m.texto.slice(0, LIMITES_ASISTENTE.textoMax) })),
          ruta,
        }),
      })
      const datos = await res.json().catch(() => ({}))
      if (!res.ok || typeof datos.respuesta !== 'string') {
        setError(typeof datos.error === 'string' ? datos.error : t('El asistente no pudo responder. Intenta de nuevo.'))
        return
      }
      setMensajes([...conPregunta, { rol: 'asistente', texto: datos.respuesta }])
    } catch {
      setError(t('No hay conexión con el panel. Revisa tu internet e intenta de nuevo.'))
    } finally {
      setPensando(false)
    }
  }

  function alEnviar(e: React.FormEvent) {
    e.preventDefault()
    void enviar(texto)
  }

  // Enter envía; Shift + Enter hace un salto de línea
  function alTeclear(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      void enviar(texto)
    }
  }

  // z-30: queda debajo del menú de celular (z-40) y de los diálogos del panel (z-50)
  if (!abierto) {
    return (
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="fixed bottom-4 right-4 z-30 flex items-center gap-2 px-4 py-3 rounded-tema shadow-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <Sparkles size={18} aria-hidden />
        {t('Asistente')}
      </button>
    )
  }

  return (
    <section
      role="dialog"
      aria-label={t('Asistente de IA')}
      data-testid="asistente-panel"
      onKeyDown={e => { if (e.key === 'Escape') setAbierto(false) }}
      className={cn(
        'fixed z-[60] flex flex-col bg-card text-card-foreground shadow-2xl',
        // Celular: toda la pantalla. md o más: panel a la derecha.
        'inset-0 md:inset-auto md:right-0 md:top-0 md:h-full md:w-[400px] md:border-l md:border-border',
      )}
    >
      {/* Encabezado */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border">
        <h2 className="flex items-center gap-2 font-semibold text-brand-ink">
          <Sparkles size={18} className="text-brand-accent" aria-hidden />
          {t('Asistente')}
        </h2>
        <div className="flex items-center gap-1">
          {mensajes.length > 0 && (
            <button
              type="button"
              onClick={() => { setMensajes([]); setError('') }}
              aria-label={t('Borrar conversación')}
              title={t('Borrar conversación')}
              className="p-2 rounded-tema text-muted-foreground hover:text-brand-ink hover:bg-muted"
            >
              <Trash2 size={16} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setAbierto(false)}
            aria-label={t('Cerrar asistente')}
            className="p-2 rounded-tema text-muted-foreground hover:text-brand-ink hover:bg-muted"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Aviso de privacidad: siempre visible mientras se puede escribir */}
      {activo && (
        <p className="px-4 py-2 text-xs text-brand-subtle bg-brand-muted/40 border-b border-border">
          {local
            ? t('No escribas datos personales de clientes. Lo que escribas se procesa en el servidor de tu organización.')
            : t('No escribas datos personales de clientes. Lo que escribas se envía al proveedor de IA que configuró tu organización.')}
          {/* La promesa sale de CAPACIDADES_ASISTENTE: si algún día cambia, el aviso cambia con ella */}
          {!CAPACIDADES_ASISTENTE.leeBaseDeDatos && <> {t('El asistente no ve tus pedidos ni tus clientes.')}</>}
        </p>
      )}

      {/* Conversación */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3" aria-live="polite">
        {!activo ? (
          // Solo administración ve el botón cuando falta configurarlo
          <div className="rounded-tema border border-border bg-muted p-4 text-sm space-y-2">
            <p className="font-semibold text-brand-ink">{t('El asistente aún no está activado.')}</p>
            {problema && <p className="text-muted-foreground">{problema}</p>}
            <p className="text-muted-foreground">
              {conPartes(
                t('Para activarlo, agrega en el hosting del panel las variables <1>ASISTENTE_PROVEEDOR</1>, <1>ASISTENTE_MODELO</1> y, si tu proveedor la pide, <1>ASISTENTE_LLAVE</1>. Funciona con OpenAI, Claude, Gemini o un modelo propio (Ollama, LM Studio). Los pasos están en el manual técnico (docs/manual-tecnico.md, sección del asistente de IA).'),
                { 1: texto => <code className="font-mono">{texto}</code> },
              )}
            </p>
            <p className="text-xs text-muted-foreground">{t('Solo administración ve este botón mientras no esté configurado.')}</p>
          </div>
        ) : mensajes.length === 0 ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {t('Pregúntame cómo usar el panel o pídeme ayuda para redactar textos. Por ejemplo:')}
            </p>
            <div className="flex flex-col gap-2">
              {SUGERENCIAS.map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void enviar(t(s))}
                  className="text-left text-sm px-3 py-2 rounded-tema border border-border hover:border-brand-accent hover:bg-brand-accent/5 text-brand-ink transition-colors"
                >
                  {t(s)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          // Cada mensaje se pinta como TEXTO: React escapa < > & y nada se
          // interpreta como HTML. Nunca uses dangerouslySetInnerHTML ni
          // conviertas Markdown a HTML aquí (lo que responde el modelo podría
          // traer código; e2e/pruebas/27-asistente.spec.ts lo comprueba).
          mensajes.map((m, i) => (
            <div key={i} className={cn('flex', m.rol === 'usuario' ? 'justify-end' : 'justify-start')}>
              <div
                className={cn(
                  'max-w-[85%] px-3 py-2 rounded-tema text-sm whitespace-pre-wrap break-words',
                  m.rol === 'usuario' ? 'bg-primary text-primary-foreground' : 'bg-muted text-brand-ink',
                )}
              >
                {m.texto}
              </div>
            </div>
          ))
        )}

        {pensando && <p className="text-sm text-muted-foreground" role="status">{t('Pensando…')}</p>}
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
        <div ref={finalRef} />
      </div>

      {/* Campo para escribir */}
      {activo && (
        <form onSubmit={alEnviar} className="flex items-end gap-2 p-3 border-t border-border">
          <textarea
            ref={campoRef}
            value={texto}
            onChange={e => setTexto(e.target.value)}
            onKeyDown={alTeclear}
            aria-label={t('Escribe tu pregunta')}
            placeholder={t('Escribe tu pregunta…')}
            rows={2}
            maxLength={LIMITES_ASISTENTE.textoMax}
            className="flex-1 resize-none rounded-tema border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            type="submit"
            disabled={pensando || texto.trim() === ''}
            className="flex items-center gap-1.5 px-3 py-2 rounded-tema bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50 hover:opacity-90 transition-opacity"
          >
            <Send size={16} aria-hidden />
            {t('Enviar')}
          </button>
        </form>
      )}
    </section>
  )
}

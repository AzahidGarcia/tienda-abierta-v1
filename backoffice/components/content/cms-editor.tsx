'use client'

import { useState, useTransition } from 'react'
import { updateCmsContent } from '@/app/actions/cms'
import type { Database } from '@tienda/shared/database.types'

type CmsItem = Database['public']['Tables']['cms_content']['Row']

export function CmsEditor({ item }: { item: CmsItem }) {
  const [body, setBody] = useState(item.body ?? '')
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)
  const meta = (item.metadata ?? {}) as Record<string, string>

  function handleSave() {
    startTransition(async () => {
      await updateCmsContent(item.id, body)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    })
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="font-semibold text-gray-900">{item.title ?? item.key}</p>
          {meta.type === 'image' && (
            <p className="text-xs text-gray-400">Imagen · sube en Supabase Storage (bucket: cms) y pega la URL pública</p>
          )}
        </div>
        {saved && <span className="text-sm text-green-600 font-medium">✓ Guardado</span>}
      </div>
      {meta.type === 'image' ? (
        <div>
          {item.image_path && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.image_path} alt={item.title ?? ''} className="w-full h-40 object-cover rounded-lg mb-3 border border-gray-100" />
          )}
          <input
            type="url"
            value={body}
            onChange={e => setBody(e.target.value)}
            placeholder="https://... (URL pública de la imagen)"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
          />
        </div>
      ) : (
        <textarea
          rows={meta.type === 'richtext' ? 6 : 2}
          value={body}
          onChange={e => setBody(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-accent"
        />
      )}
      <div className="flex justify-end mt-3">
        <button
          onClick={handleSave}
          disabled={isPending}
          className="bg-brand-accent text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-accent/90 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </div>
  )
}

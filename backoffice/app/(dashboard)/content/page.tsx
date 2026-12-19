import { requireStaff } from '@/lib/auth'
import { CmsEditor } from '@/components/content/cms-editor'

export default async function ContentPage() {
  // Verifica que sea staff ANTES de usar el cliente con service-role
  const { db: supabase } = await requireStaff()
  const { data: items } = await supabase.from('cms_content').select('*').order('key')

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Contenido de la tienda</h1>
        <p className="text-gray-500 text-sm">Edita textos e imágenes de la tienda sin tocar código.</p>
      </div>
      <div className="space-y-4">
        {(items ?? []).map(item => (
          <CmsEditor key={item.id} item={item} />
        ))}
      </div>
    </div>
  )
}

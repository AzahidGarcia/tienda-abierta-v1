import { requireStaff } from '@/lib/auth'
import { notFound } from 'next/navigation'
import { ProductForm } from '@/components/products/product-form'
import Link from 'next/link'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Editar producto'))

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = await leerTraductor()
  // Verifica que sea staff ANTES de usar el cliente con service-role
  const { db: supabase } = await requireStaff()
  // En Next 15+ `params` llega como Promise: hay que esperarlo.
  const { id } = await params
  const { data: product } = await supabase
    .from('products')
    .select('*, product_variants(*)')
    .eq('id', id)
    .single()

  if (!product) notFound()

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Link href="/products" className="text-sm text-gray-400 hover:text-gray-600 mb-4 block">{t('← Volver a productos')}</Link>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('Editar: {producto}', { producto: product.name })}</h1>
      <ProductForm product={product as any} />
    </div>
  )
}

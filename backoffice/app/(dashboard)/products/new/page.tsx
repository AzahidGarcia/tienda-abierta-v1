import { ProductForm } from '@/components/products/product-form'
import Link from 'next/link'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Nuevo producto'))

export default async function NewProductPage() {
  const { t } = await leerTraductor()
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Link href="/products" className="text-sm text-gray-400 hover:text-gray-600 mb-4 block">{t('← Volver a productos')}</Link>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('Agregar producto')}</h1>
      <ProductForm />
    </div>
  )
}

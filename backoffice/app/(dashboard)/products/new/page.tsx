import { ProductForm } from '@/components/products/product-form'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Nuevo producto' }

export default function NewProductPage() {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Link href="/products" className="text-sm text-gray-400 hover:text-gray-600 mb-4 block">← Volver a productos</Link>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Agregar producto</h1>
      <ProductForm />
    </div>
  )
}

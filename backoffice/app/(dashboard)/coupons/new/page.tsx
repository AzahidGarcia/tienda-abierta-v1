import { CouponForm } from '@/components/coupons/coupon-form'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Nuevo cupón' }

export default function NewCouponPage() {
  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Link href="/coupons" className="text-sm text-gray-400 hover:text-gray-600 mb-4 block">← Volver a cupones</Link>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Nuevo cupón</h1>
      <CouponForm />
    </div>
  )
}

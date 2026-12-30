import { requireStaff } from '@/lib/auth'
import { notFound } from 'next/navigation'
import { CouponForm } from '@/components/coupons/coupon-form'
import Link from 'next/link'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { conPartes } from '@tienda/shared/idiomas-partes'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Editar cupón'))

export default async function EditCouponPage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = await leerTraductor()
  // Verifica que sea staff ANTES de usar el cliente con service-role
  const { db: supabase } = await requireStaff()
  // En Next 15+ `params` llega como Promise: hay que esperarlo.
  const { id } = await params
  const { data: coupon } = await supabase
    .from('coupons')
    .select('*')
    .eq('id', id)
    .single()

  if (!coupon) notFound()

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Link href="/coupons" className="text-sm text-gray-400 hover:text-gray-600 mb-4 block">{t('← Volver a cupones')}</Link>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {conPartes(t('Editar cupón: <1>{codigo}</1>', { codigo: coupon.code }), { 1: texto => <span className="font-mono">{texto}</span> })}
      </h1>
      <CouponForm coupon={coupon} />
    </div>
  )
}

import { CouponForm } from '@/components/coupons/coupon-form'
import Link from 'next/link'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Nuevo cupón'))

export default async function NewCouponPage() {
  const { t } = await leerTraductor()
  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Link href="/coupons" className="text-sm text-gray-400 hover:text-gray-600 mb-4 block">{t('← Volver a cupones')}</Link>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('Nuevo cupón')}</h1>
      <CouponForm />
    </div>
  )
}

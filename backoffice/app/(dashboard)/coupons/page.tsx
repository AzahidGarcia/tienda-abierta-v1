import { requireStaff } from '@/lib/auth'
import { formatDate } from '@/lib/utils'
import { formatCurrency } from '@tienda/shared/dinero'
import { Tag } from 'lucide-react'
import Link from 'next/link'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

export default async function CouponsPage() {
  const { t, locale } = await leerTraductor()
  // Verifica que sea staff ANTES de usar el cliente con service-role
  const { db: supabase } = await requireStaff()
  const { data: coupons } = await supabase
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('Cupones')}</h1>
          <p className="text-gray-500 text-sm">{t('Códigos de descuento para la tienda')}</p>
        </div>
        <Link href="/coupons/new" className="flex items-center gap-2 bg-brand-accent text-white px-4 py-2 rounded-lg hover:bg-brand-accent/90 transition-colors font-medium text-sm">
          <Tag size={16} /> {t('Nuevo cupón')}
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t('Código')}</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t('Descuento')}</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">{t('Usos')}</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">{t('Vigencia')}</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t('Estado')}</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {(coupons ?? []).map(coupon => {
              const isExpired = coupon.valid_until && new Date(coupon.valid_until) < new Date()
              const isExhausted = coupon.max_uses !== null && coupon.uses_count >= coupon.max_uses
              const isActive = coupon.is_active && !isExpired && !isExhausted

              return (
                <tr key={coupon.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <span className="font-mono font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded">{coupon.code}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm font-semibold text-gray-900">
                      {/* fixed: discount_value está en centavos */}
                      {coupon.discount_type === 'percentage' ? `${coupon.discount_value}%` : formatCurrency(Number(coupon.discount_value), locale)}
                    </span>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell">
                    <span className="text-sm text-gray-600">
                      {coupon.uses_count} / {coupon.max_uses ?? '∞'}
                    </span>
                  </td>
                  <td className="px-5 py-4 hidden lg:table-cell">
                    <span className="text-sm text-gray-500">
                      {coupon.valid_until ? formatDate(coupon.valid_until, locale) : t('Sin expiración')}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      isActive ? 'bg-green-100 text-green-800' :
                      isExpired ? 'bg-gray-100 text-gray-500' :
                      isExhausted ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {isActive ? t('Activo', undefined, 'cupón') : isExpired ? t('Vencido') : isExhausted ? t('Agotado', undefined, 'cupón') : t('Inactivo', undefined, 'cupón')}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link href={`/coupons/${coupon.id}`} className="text-sm text-brand-accent hover:underline font-medium">{t('Editar')}</Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {(!coupons || coupons.length === 0) && (
          <div className="p-12 text-center">
            <Tag size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-400">{t('No hay cupones todavía. Crea el primero.')}</p>
          </div>
        )}
      </div>
    </div>
  )
}

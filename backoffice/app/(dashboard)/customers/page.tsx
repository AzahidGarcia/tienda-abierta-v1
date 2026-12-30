import { requireStaff } from '@/lib/auth'
import { formatDate } from '@/lib/utils'
import { Users } from 'lucide-react'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

export default async function CustomersPage() {
  const { t, tn, locale } = await leerTraductor()
  // Verifica que sea staff ANTES de usar el cliente con service-role
  const { db: supabase } = await requireStaff()
  const { data: customers } = await supabase
    .from('customers')
    .select(`
      id, full_name, email, phone, consumption_goal, created_at,
      orders(id)
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('Clientes')}</h1>
        <p className="text-gray-500 text-sm">{tn(customers?.length ?? 0, '{n} cliente registrado', '{n} clientes registrados')}</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t('Cliente')}</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">{t('Teléfono')}</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">{t('Objetivo')}</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">{t('Pedidos')}</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">{t('Desde', undefined, 'fecha de registro')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {(customers ?? []).map(c => (
              <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-4">
                  <p className="font-medium text-gray-900">{c.full_name ?? t('Sin nombre')}</p>
                  <p className="text-xs text-gray-400">{c.email}</p>
                </td>
                <td className="px-5 py-4 hidden md:table-cell text-sm text-gray-600">{c.phone ?? '—'}</td>
                <td className="px-5 py-4 hidden lg:table-cell">
                  {c.consumption_goal ? (
                    <span className="text-xs bg-brand-muted text-gray-700 px-2 py-0.5 rounded-full font-medium">{c.consumption_goal}</span>
                  ) : '—'}
                </td>
                <td className="px-5 py-4 hidden md:table-cell text-sm font-semibold text-gray-900">
                  {(c.orders as any[])?.length ?? 0}
                </td>
                <td className="px-5 py-4 hidden lg:table-cell text-sm text-gray-500">{formatDate(c.created_at, locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!customers || customers.length === 0) && (
          <div className="p-12 text-center">
            <Users size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-400 text-sm">{t('Aún no hay clientes registrados.')}</p>
          </div>
        )}
      </div>
    </div>
  )
}

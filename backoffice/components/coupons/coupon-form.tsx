'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveCoupon } from '@/app/actions/coupons'
import type { Database } from '@tienda/shared/database.types'
import { centsToPesos, pesosToCents } from '@tienda/shared/dinero'
import Link from 'next/link'
import { useIdioma } from '@tienda/shared/idiomas-react'
import { conPartes } from '@tienda/shared/idiomas-partes'
import { marca } from '@tienda/shared/idiomas'

type Coupon = Database['public']['Tables']['coupons']['Row']

const DISCOUNT_TYPES = [
  { value: 'percentage', label: marca('Porcentaje (%)') },
  { value: 'fixed', label: marca('Monto fijo (MXN)') },
]

export function CouponForm({ coupon }: { coupon?: Coupon }) {
  const { t } = useIdioma()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    code: coupon?.code ?? '',
    discount_type: coupon?.discount_type ?? 'percentage',
    // En la BD, un monto fijo está en centavos; en el formulario se edita en pesos
    discount_value: coupon
      ? String(coupon.discount_type === 'fixed' ? centsToPesos(Number(coupon.discount_value)) : coupon.discount_value)
      : '',
    // El pedido mínimo también se guarda en centavos y se edita en pesos (con 2 decimales)
    minimum_order_cents: coupon?.minimum_order_cents ? centsToPesos(coupon.minimum_order_cents).toFixed(2) : '',
    max_uses: coupon?.max_uses ? String(coupon.max_uses) : '',
    valid_until: coupon?.valid_until ? coupon.valid_until.slice(0, 10) : '',
    is_active: coupon?.is_active ?? true,
  })

  function set(field: keyof typeof form, value: string | boolean) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const fd = new FormData()
    if (coupon?.id) fd.set('id', coupon.id)
    fd.set('code', form.code.toUpperCase().trim())
    fd.set('discount_type', form.discount_type)
    fd.set('discount_value', String(form.discount_value))
    fd.set('minimum_order_cents', form.minimum_order_cents ? String(pesosToCents(parseFloat(form.minimum_order_cents))) : '0')
    fd.set('max_uses', form.max_uses ? String(form.max_uses) : '')
    fd.set('valid_until', form.valid_until || '')
    fd.set('is_active', form.is_active ? 'true' : 'false')

    const result = await saveCoupon(fd)
    if (result?.error) { setError(result.error); setSaving(false); return }
    router.push('/coupons')
    router.refresh()
  }

  const inputClass = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent'
  const labelClass = 'block text-sm font-medium text-gray-700 mb-1'

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white border border-gray-200 rounded-xl p-6">
      <div>
        <label className={labelClass}>{t('Código de cupón *')}</label>
        <input
          value={form.code}
          onChange={e => set('code', e.target.value)}
          required
          placeholder="VERANO20"
          className={`${inputClass} uppercase`}
        />
        <p className="text-xs text-gray-400 mt-1">{t('El código se guardará en mayúsculas.')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>{t('Tipo de descuento *')}</label>
          <select value={form.discount_type} onChange={e => set('discount_type', e.target.value)} className={inputClass}>
            {DISCOUNT_TYPES.map(({ value, label }) => (
              <option key={value} value={value}>{t(label)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>
            {conPartes(form.discount_type === 'percentage' ? t('Valor * <1>(%)</1>') : t('Valor * <1>(MXN)</1>'), {
              1: texto => <span className="text-gray-400 font-normal">{texto}</span>,
            })}
          </label>
          <input
            type="number"
            min="0"
            max={form.discount_type === 'percentage' ? 100 : undefined}
            step={form.discount_type === 'percentage' ? 1 : 0.01}
            value={form.discount_value}
            onChange={e => set('discount_value', e.target.value)}
            required
            placeholder={form.discount_type === 'percentage' ? '15' : '50.00'}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>{t('Pedido mínimo (MXN)')}</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.minimum_order_cents}
            onChange={e => set('minimum_order_cents', e.target.value)}
            placeholder="0.00"
            className={inputClass}
          />
          <p className="text-xs text-gray-400 mt-1">{t('Deja vacío para sin mínimo.')}</p>
        </div>
        <div>
          <label className={labelClass}>{t('Máximo de usos')}</label>
          <input
            type="number"
            min="1"
            step="1"
            value={form.max_uses}
            onChange={e => set('max_uses', e.target.value)}
            placeholder={t('Ilimitado')}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>{t('Fecha de expiración')}</label>
        <input
          type="date"
          value={form.valid_until}
          onChange={e => set('valid_until', e.target.value)}
          className={inputClass}
        />
        <p className="text-xs text-gray-400 mt-1">{t('Deja vacío para sin expiración.')}</p>
      </div>

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="is_active"
          checked={form.is_active}
          onChange={e => set('is_active', e.target.checked)}
          className="w-4 h-4 accent-brand-accent"
        />
        <label htmlFor="is_active" className="text-sm font-medium text-gray-700">{t('Cupón activo')}</label>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="bg-brand-accent text-white px-6 py-2 rounded-lg font-semibold text-sm hover:bg-brand-accent/90 disabled:opacity-50 transition-colors"
        >
          {saving ? t('Guardando...') : coupon ? t('Guardar cambios') : t('Crear cupón')}
        </button>
        <Link href="/coupons" className="px-6 py-2 rounded-lg font-semibold text-sm text-gray-600 hover:bg-gray-100 transition-colors">
          {t('Cancelar')}
        </Link>
      </div>
    </form>
  )
}

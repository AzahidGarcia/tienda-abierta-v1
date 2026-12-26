'use client'

import { useState, useTransition } from 'react'
import { saveProduct } from '@/app/actions/products'
import { useRouter } from 'next/navigation'
import type { Database } from '@tienda/shared/database.types'
import { centsToPesos, pesosToCents } from '@tienda/shared/dinero'
import { siteConfig } from '@tienda/shared/site-config'
import { CATEGORIA_OTRO, etiquetaCategoria, etiquetaTipoProducto, type ColumnaSello, type TipoProducto } from '@tienda/shared/nichos'
import { useIdioma } from '@tienda/shared/idiomas-react'
import { marca } from '@tienda/shared/idiomas'

type Product = Database['public']['Tables']['products']['Row'] & {
  product_variants?: Database['public']['Tables']['product_variants']['Row'][]
}

// El nicho (NEXT_PUBLIC_NICHO) decide qué secciones, tipos y sellos se ven aquí.
// Los campos de secciones ocultas se conservan tal cual al guardar.
const NICHO = siteConfig.nicho
// En cosméticos otros idiomas usan otra palabra para "ingredientes" (de: Inhaltsstoffe, no Zutaten)
const ES_BELLEZA = NICHO.nombre === 'belleza'

// Categorías y colores sugeridos salen de packages/shared/site-config.ts
// (se guardan en español; en pantalla se traducen con etiquetaCategoria)
const PRODUCT_OBJECTIVES = [...siteConfig.categories.map(c => c.name), CATEGORIA_OTRO]
// Nombre de la variante cuando solo hay una. Se GUARDA en la base: no se traduce.
const VARIANTE_UNICA = 'Única'
const ACCENT_COLORS = [
  { label: marca('Neutro'), value: siteConfig.defaultProductColor },
  ...siteConfig.categories.map(c => ({ label: c.name, value: c.color })),
  { label: marca('Personalizado'), value: 'custom' },
]

export function ProductForm({ product }: { product?: Product }) {
  const { t, locale } = useIdioma()
  // A media frase la variante va en minúscula, salvo en alemán: los sustantivos llevan mayúscula
  const nombreVariante = t(NICHO.nombreVariante)
  const variante = locale.startsWith('de') ? nombreVariante : nombreVariante.toLocaleLowerCase(locale)
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const [name, setName]                     = useState(product?.name ?? '')
  const [objective, setObjective]           = useState(product?.objective ?? PRODUCT_OBJECTIVES[0])
  const [productType, setProductType]       = useState<TipoProducto>(product?.product_type ?? NICHO.tiposProducto[0].tipo)
  const [description, setDescription]       = useState(product?.description ?? '')
  // Si el color guardado no está en la lista, se muestra como "Personalizado"
  const initialColor = product?.accent_hex ?? siteConfig.defaultProductColor
  const isPresetColor = ACCENT_COLORS.some(c => c.value === initialColor)
  const [accentHex, setAccentHex]           = useState<string>(isPresetColor ? initialColor : 'custom')
  const [customColor, setCustomColor]       = useState(initialColor)
  const [tagline, setTagline]               = useState(product?.tagline ?? '')
  const [ingredientsCombo, setIngredientsCombo] = useState(product?.ingredients_combo ?? '')
  const [functionalCompound, setFunctionalCompound] = useState(product?.functional_compound ?? '')
  const [functionalAmount, setFunctionalAmount]     = useState(product?.functional_amount ?? '')
  const [netContent, setNetContent]         = useState(product?.net_content ?? '')
  const [usageInstructions, setUsageInstructions] = useState(product?.usage_instructions ?? '')
  const [warnings, setWarnings]             = useState((product?.warnings ?? []).join('\n'))
  const [ingredientsList, setIngredientsList] = useState((product?.ingredients_list ?? []).join(', '))
  const [badgeColdPressed, setBadgeColdPressed] = useState(product?.badge_cold_pressed ?? false)
  const [badgeNoSugar, setBadgeNoSugar]     = useState(product?.badge_no_sugar ?? false)
  const [badgeNoPreservatives, setBadgeNoPreservatives] = useState(product?.badge_no_preservatives ?? false)
  const [isActive, setIsActive]             = useState(product?.is_active ?? true)

  // Variant (simplified: one variant for now)
  const existingVariant = product?.product_variants?.[0]
  const [variantName, setVariantName]       = useState(existingVariant?.name ?? VARIANTE_UNICA)
  const [sku, setSku]                       = useState(existingVariant?.sku ?? '')
  // Ojo: aquí el precio está en PESOS; se convierte a centavos al guardar
  const [priceCents, setPriceCents]         = useState(existingVariant ? centsToPesos(existingVariant.price_cents) : 50)

  const effectiveColor = accentHex === 'custom' ? customColor : accentHex

  // Tipos que ofrece el nicho; si el producto ya tenía otro tipo, también se muestra
  const tiposVisibles = NICHO.tiposProducto.some(t => t.tipo === productType)
    ? NICHO.tiposProducto.map(t => t.tipo)
    : [productType, ...NICHO.tiposProducto.map(t => t.tipo)]

  // Sellos del nicho, cada uno con su estado y su texto
  const estadoSellos: Record<ColumnaSello, { val: boolean; set: (v: boolean) => void }> = {
    badge_cold_pressed:     { val: badgeColdPressed,     set: setBadgeColdPressed },
    badge_no_sugar:         { val: badgeNoSugar,         set: setBadgeNoSugar },
    badge_no_preservatives: { val: badgeNoPreservatives, set: setBadgeNoPreservatives },
  }
  const sellosNicho = NICHO.secciones.sellos
    ? (Object.keys(NICHO.sellos) as ColumnaSello[]).map(col => ({ col, label: t(NICHO.sellos[col]!), ...estadoSellos[col] }))
    : []

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    startTransition(async () => {
      const result = await saveProduct({
        id: product?.id,
        name, objective, productType, description, tagline,
        accentHex: effectiveColor,
        ingredientsCombo, functionalCompound, functionalAmount,
        functionalDoseLabel: functionalAmount && functionalCompound ? `${functionalAmount} ${functionalCompound}` : '',
        netContent, usageInstructions,
        warnings: warnings.split('\n').map(w => w.trim()).filter(Boolean),
        ingredientsList: ingredientsList.split(',').map(i => i.trim()).filter(Boolean),
        badgeColdPressed, badgeNoSugar, badgeNoPreservatives,
        isActive,
        // variant
        variantId: existingVariant?.id,
        variantName, sku,
        priceCents: pesosToCents(priceCents),
      })

      if (result?.error) { setError(result.error); return }
      router.push('/products')
      router.refresh()
    })
  }

  const inputClass = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent'
  const labelClass = 'block text-sm font-medium text-gray-700 mb-1'

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic info */}
      <Card title={t('Información básica')}>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={labelClass}>{t('Nombre del producto *')}</label>
            <input value={name} onChange={e => setName(e.target.value)} required className={inputClass} placeholder={t('Nombre del producto')} />
          </div>
          <div>
            <label className={labelClass}>{t('Categoría *')}</label>
            <select value={objective} onChange={e => setObjective(e.target.value)} className={inputClass}>
              {PRODUCT_OBJECTIVES.map(o => <option key={o} value={o}>{etiquetaCategoria(t, o)}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>{t('Tipo')}</label>
            <select value={productType} onChange={e => setProductType(e.target.value as TipoProducto)} className={inputClass}>
              {tiposVisibles.map(tipo => (
                <option key={tipo} value={tipo}>{t(etiquetaTipoProducto(tipo, NICHO))}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>{t('Tagline corto (aparece bajo el nombre)')}</label>
            <input value={tagline} onChange={e => setTagline(e.target.value)} className={inputClass} placeholder={t('Frase corta que describe el producto')} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>{t('Descripción larga')}</label>
            <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} className={inputClass} />
          </div>
        </div>
      </Card>

      {/* Color */}
      <Card title={t('Color del producto')}>
        <p className="text-xs text-gray-400 mb-3">{t('Este color define el bloque visual del producto en la tienda. Cada producto tiene su propio color.')}</p>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
          {ACCENT_COLORS.map(c => (
            <button
              key={c.value} type="button"
              onClick={() => setAccentHex(c.value)}
              className={`p-2 rounded-lg border-2 text-center transition-all ${accentHex === c.value ? 'border-brand-ink scale-105' : 'border-gray-200'}`}
            >
              {c.value !== 'custom' && (
                <div className="w-8 h-8 rounded-full mx-auto mb-1" style={{ backgroundColor: c.value }} />
              )}
              <p className="text-[10px] font-medium text-gray-600 leading-tight">{t(c.label)}</p>
            </button>
          ))}
        </div>
        {accentHex === 'custom' && (
          <div className="flex items-center gap-3">
            <input type="color" value={customColor} onChange={e => setCustomColor(e.target.value)} className="w-12 h-10 rounded cursor-pointer border border-gray-300" />
            <input type="text" value={customColor} onChange={e => setCustomColor(e.target.value)} className="w-32 border border-gray-300 rounded-lg px-3 py-2 font-mono text-sm uppercase" placeholder="#000000" />
            <div className="w-10 h-10 rounded-lg" style={{ backgroundColor: customColor }} />
          </div>
        )}
      </Card>

      {/* Detalles: cada bloque aparece solo si el nicho lo usa (packages/shared/nichos.ts) */}
      <Card title={t('Detalles del producto')}>
        <div className="grid sm:grid-cols-2 gap-4">
          {NICHO.secciones.ingredientes && (
            <div>
              <label className={labelClass}>{ES_BELLEZA ? t('Ingredientes (resumen corto)', undefined, 'belleza') : t('Ingredientes (resumen corto)')}</label>
              <input value={ingredientsCombo} onChange={e => setIngredientsCombo(e.target.value)} className={inputClass} placeholder={t('Ejemplo: Espinaca · Pepino')} />
            </div>
          )}
          {NICHO.secciones.contenidoNeto && (
            <div>
              <label className={labelClass}>{t('Contenido neto')}</label>
              <input value={netContent} onChange={e => setNetContent(e.target.value)} className={inputClass} placeholder={NICHO.ejemploContenido || t('(opcional)')} />
            </div>
          )}
          {NICHO.secciones.ingredientes && (
            <>
              <div>
                <label className={labelClass}>{t('Ingrediente destacado (opcional)')}</label>
                <input value={functionalCompound} onChange={e => setFunctionalCompound(e.target.value)} className={inputClass} placeholder={t('(opcional)')} />
              </div>
              <div>
                <label className={labelClass}>{t('Cantidad del ingrediente (opcional)')}</label>
                <input value={functionalAmount} onChange={e => setFunctionalAmount(e.target.value)} className={inputClass} placeholder={t('(opcional)')} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>{ES_BELLEZA ? t('Lista completa de ingredientes (separados por coma)', undefined, 'belleza') : t('Lista completa de ingredientes (separados por coma)')}</label>
                <input value={ingredientsList} onChange={e => setIngredientsList(e.target.value)} className={inputClass} placeholder={t('Ingrediente 1, Ingrediente 2')} />
              </div>
            </>
          )}
          <div className="sm:col-span-2">
            <label className={labelClass}>{t('Modo de uso o cuidados (opcional)')}</label>
            <textarea rows={2} value={usageInstructions} onChange={e => setUsageInstructions(e.target.value)} className={inputClass} />
          </div>
          {NICHO.secciones.advertencias && (
            <div className="sm:col-span-2">
              <label className={labelClass}>{t('Advertencias (una por línea)')}</label>
              <textarea rows={2} value={warnings} onChange={e => setWarnings(e.target.value)} className={inputClass} />
            </div>
          )}
        </div>
        {/* Sellos del nicho */}
        {sellosNicho.length > 0 && (
          <div className="flex flex-wrap gap-4 mt-4">
            {sellosNicho.map(({ col, label, val, set }) => (
              <label key={col} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={val} onChange={e => set(e.target.checked)} className="w-4 h-4 text-brand-accent border-gray-300 rounded" />
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>
        )}
      </Card>

      {/* Pricing & variant */}
      <Card title={t('{variante} y precio', { variante: t(NICHO.nombreVariante) })}>
        <p className="text-xs text-gray-400 mb-4">{t('Un producto puede tener varias variantes ({variante}). Aquí gestionas la principal; si solo hay una, deja "{unica}".', { variante, unica: VARIANTE_UNICA })}</p>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>{t(NICHO.nombreVariante)}</label>
            <input value={variantName} onChange={e => setVariantName(e.target.value)} className={inputClass} placeholder={t(NICHO.ejemploVariante)} />
          </div>
          <div>
            <label className={labelClass}>{t('SKU (código único)')}</label>
            <input value={sku} onChange={e => setSku(e.target.value)} className={`${inputClass} font-mono uppercase`} placeholder="PROD-001" />
          </div>
          <div>
            <label className={labelClass}>{t('Precio (MXN)')}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
              <input
                type="number" min={0} step={0.01}
                value={priceCents}
                onChange={e => setPriceCents(parseFloat(e.target.value) || 0)}
                className={`${inputClass} pl-7`} placeholder="50.00"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Status */}
      <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl p-4">
        <div>
          <p className="font-medium text-gray-900">{t('Estado del producto')}</p>
          <p className="text-xs text-gray-400">{isActive ? t('Visible en la tienda') : t('Oculto para los clientes')}</p>
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={isActive} onChange={e => setIsActive(e.target.checked)} className="sr-only" />
          <div className={`w-12 h-6 rounded-full transition-colors ${isActive ? 'bg-green-500' : 'bg-gray-300'} relative`}>
            <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isActive ? 'translate-x-6' : 'translate-x-0.5'}`} />
          </div>
          <span className="text-sm font-medium text-gray-700">{isActive ? t('Activo') : t('Inactivo')}</span>
        </label>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <div className="flex gap-3">
        <button type="button" onClick={() => router.back()} className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium text-sm">
          {t('Cancelar')}
        </button>
        <button type="submit" disabled={isPending}
          className="flex-1 bg-brand-accent text-white py-2.5 rounded-lg font-bold text-sm hover:bg-brand-accent/90 disabled:opacity-50 transition-colors">
          {isPending ? t('Guardando...') : product ? t('Guardar cambios') : t('Crear producto')}
        </button>
      </div>
    </form>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="font-semibold text-gray-900 mb-4">{title}</h3>
      {children}
    </div>
  )
}

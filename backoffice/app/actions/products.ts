'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
// zod 4: z.guid() acepta cualquier UUID 8-4-4-4-12, igual que z.string().uuid() en zod 3
// (z.uuid() de zod 4 es más estricto y rechazaría IDs de prueba no RFC).
import { requireStaff } from '@/lib/auth'
import { generateSlug } from '@/lib/utils'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

const text = (max: number) => z.string().trim().max(max)

// Los mensajes van marcados: saveProduct() los traduce al responder.
const productSchema = z.object({
  id: z.guid().optional(),
  name: text(120).min(2, marca('El nombre debe tener al menos 2 caracteres.')),
  objective: text(60).min(1, marca('Elige una categoría.')),
  // 'simple' es el tipo normal; 'shot' y 'juice' vienen del ejemplo de jugos (ver nichos.ts)
  productType: z.enum(['simple', 'shot', 'juice', 'bundle']),
  description: text(5000),
  tagline: text(200),
  accentHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, marca('El color debe tener formato #RRGGBB.')),
  ingredientsCombo: text(200),
  functionalCompound: text(120),
  functionalAmount: text(60),
  functionalDoseLabel: text(200),
  netContent: text(60),
  usageInstructions: text(2000),
  warnings: z.array(text(300)).max(20),
  ingredientsList: z.array(text(120)).max(50),
  badgeColdPressed: z.boolean(),
  badgeNoSugar: z.boolean(),
  badgeNoPreservatives: z.boolean(),
  isActive: z.boolean(),
  variantId: z.guid().optional(),
  variantName: text(120).min(1, marca('La variante necesita un nombre.')),
  sku: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{2,60}$/, marca('El SKU solo admite letras, números, - y _.')),
  priceCents: z.number().int().positive(marca('El precio debe ser mayor a 0.')).max(10_000_000),
})

export type SaveProductInput = z.input<typeof productSchema>

export async function saveProduct(rawInput: SaveProductInput) {
  const { t } = await leerTraductor()
  const { db } = await requireStaff()

  const parsed = productSchema.safeParse(rawInput)
  if (!parsed.success) return { error: t(parsed.error.issues[0]?.message ?? marca('Datos inválidos.')) }
  const input = parsed.data

  const productData = {
    name:                   input.name,
    slug:                   generateSlug(input.name),
    objective:              input.objective,
    product_type:           input.productType,
    description:            input.description || null,
    tagline:                input.tagline || null,
    accent_hex:             input.accentHex,
    ingredients_combo:      input.ingredientsCombo || null,
    functional_compound:    input.functionalCompound || null,
    functional_amount:      input.functionalAmount || null,
    functional_dose_label:  input.functionalDoseLabel || null,
    net_content:            input.netContent || null,
    usage_instructions:     input.usageInstructions || null,
    warnings:               input.warnings.filter(Boolean),
    ingredients_list:       input.ingredientsList.filter(Boolean),
    badge_cold_pressed:     input.badgeColdPressed,
    badge_no_sugar:         input.badgeNoSugar,
    badge_no_preservatives: input.badgeNoPreservatives,
    is_active:              input.isActive,
  }

  if (!productData.slug) return { error: t('El nombre debe contener letras o números.') }

  let productId = input.id

  if (input.id) {
    const { error } = await db.from('products').update(productData).eq('id', input.id)
    if (error) return dbError('actualizar producto', t('No se pudo actualizar producto.'), error)
  } else {
    const { data, error } = await db.from('products').insert(productData).select('id').single()
    if (error || !data) return dbError('crear producto', t('No se pudo crear producto.'), error)
    productId = data.id
  }

  // Variante principal (el formulario maneja una sola por ahora)
  if (input.variantId) {
    const { error } = await db.from('product_variants').update({
      name: input.variantName, sku: input.sku, price_cents: input.priceCents,
    }).eq('id', input.variantId).eq('product_id', productId!)
    if (error) return dbError('actualizar variante', t('No se pudo actualizar variante.'), error)
  } else if (productId) {
    const { data: variant, error } = await db
      .from('product_variants')
      .insert({ product_id: productId, name: input.variantName, sku: input.sku, price_cents: input.priceCents })
      .select('id')
      .single()
    if (error || !variant) return dbError('crear variante', t('No se pudo crear variante.'), error)

    const { error: invError } = await db.from('inventory').insert({
      variant_id: variant.id, quantity: 0, low_stock_threshold: 5, auto_hide_when_empty: false,
    })
    if (invError) return dbError('crear inventario', t('No se pudo crear inventario.'), invError)
  }

  revalidatePath('/products')
  revalidatePath('/')
  return { success: true, productId }
}

// Registra el detalle en el servidor y devuelve un mensaje genérico al navegador.
// `accion` es para el registro (en español); `mensaje` ya viene traducido.
async function dbError(accion: string, mensaje: string, error: { code?: string } | null) {
  const { t } = await leerTraductor()
  console.error(`[products] error al ${accion}`, error)
  if (error?.code === '23505') return { error: t('Ya existe un producto o SKU con ese nombre/código.') }
  return { error: mensaje }
}

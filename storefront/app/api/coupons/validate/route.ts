import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { couponDiscountCents, couponProblem } from '@tienda/shared/cupones'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

// Vista previa del cupón en el checkout. La tabla coupons ya no es legible
// por el público (migración 004), así que se consulta con la service-role key
// y solo se devuelve lo mínimo. El checkout vuelve a validar todo al pagar.

// In-memory rate limiter: max 10 coupon checks per IP per minute
const rateMap = new Map<string, { count: number; reset: number }>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = rateMap.get(ip)
  if (!entry || now > entry.reset) {
    rateMap.set(ip, { count: 1, reset: now + 60_000 })
    return true
  }
  if (entry.count >= 10) return false
  entry.count++
  return true
}

export async function GET(req: NextRequest) {
  const traductor = await leerTraductor()
  const { t } = traductor
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: t('Demasiadas solicitudes. Intenta en un minuto.') }, { status: 429 })
  }

  const code     = req.nextUrl.searchParams.get('code')
  const subtotal = Math.max(0, parseInt(req.nextUrl.searchParams.get('subtotal') ?? '0') || 0)

  if (!code || typeof code !== 'string' || code.length > 50)
    return NextResponse.json({ error: t('Código requerido') }, { status: 400 })

  const sanitizedCode = code.toUpperCase().replace(/[^A-Z0-9\-_]/g, '')
  if (!sanitizedCode)
    return NextResponse.json({ error: t('Código inválido') }, { status: 400 })

  const db = createServiceClient()
  const { data: coupon, error } = await db
    .from('coupons')
    .select('*')
    .eq('code', sanitizedCode)
    .maybeSingle()

  if (error) {
    console.error('[coupons/validate] error consultando cupón', error)
    return NextResponse.json({ error: t('No se pudo validar el cupón') }, { status: 500 })
  }
  if (!coupon)
    return NextResponse.json({ error: t('Cupón no válido o inactivo') }, { status: 400 })

  const problem = couponProblem(coupon, subtotal, new Date(), traductor)
  if (problem)
    return NextResponse.json({ error: problem }, { status: 400 })

  return NextResponse.json({
    couponId: coupon.id,
    discountCents: couponDiscountCents(coupon, subtotal),
    code: coupon.code,
  })
}

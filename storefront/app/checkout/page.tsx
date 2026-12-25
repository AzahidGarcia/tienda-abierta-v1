import { CheckoutForm } from '@/components/checkout/checkout-form'
import { createClient } from '@/lib/supabase/server'
import { siteConfig, textosMarca } from '@tienda/shared/site-config'
import { costoEnvioCents } from '@tienda/shared/entrega'
import { NOMBRE_VISIBLE_PROVEEDOR } from '@tienda/shared/pagos-config'
import { proveedorActivo } from '@/lib/pagos-en-linea/tipos'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Checkout'))

export default async function CheckoutPage() {
  const { t } = await leerTraductor()
  const supabase = await createClient()
  const modos = siteConfig.entrega.modos

  // Zonas solo hacen falta si el modo "zonas" está activo
  const { data: zones } = modos.includes('zonas')
    ? await supabase
        .from('delivery_zones')
        .select('colonia, cp')
        .eq('is_active', true)
        .order('colonia')
    : { data: [] as { colonia: string; cp: string | null }[] }

  // Costo del envío nacional: app_config (panel) gana a la variable NEXT_PUBLIC_COSTO_ENVIO.
  // Es solo para mostrarlo: el servidor lo vuelve a calcular al crear el pedido.
  const { data: filaEnvio } = await supabase
    .from('app_config')
    .select('value')
    .eq('key', 'shipping_flat_cents')
    .maybeSingle()
  const costoEnvio = costoEnvioCents(filaEnvio?.value, siteConfig.entrega.costoEnvioVariable)

  // ¿Hay pago en línea? Al navegador solo le pasamos el nombre del proveedor.
  const proveedor = proveedorActivo()

  const { data: { user } } = await supabase.auth.getUser()

  let customerProfile: { full_name: string | null; phone: string | null; email: string } | null = null
  if (user) {
    const { data } = await supabase
      .from('customers')
      .select('full_name, phone, email')
      .eq('id', user.id)
      .maybeSingle()
    customerProfile = data
  }

  return (
    <main className="pt-24 pb-16 px-4 max-w-5xl mx-auto min-h-screen">
      <h1 className="font-display text-4xl text-brand-ink mb-8 font-semibold">{t('Checkout')}</h1>
      <CheckoutForm
        deliveryZones={(zones ?? []).map(z => z.colonia)}
        modosEntrega={modos}
        costoEnvioCents={costoEnvio}
        direccionTienda={textosMarca(t).direccionTienda}
        proveedorEnLinea={proveedor ? NOMBRE_VISIBLE_PROVEEDOR[proveedor.nombre] : null}
        user={user ? { id: user.id, email: user.email ?? '' } : null}
        customerProfile={customerProfile}
      />
    </main>
  )
}

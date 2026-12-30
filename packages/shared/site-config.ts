// ============================================================
// @tienda/shared/site-config: EL ÚNICO lugar donde se arma la marca de la tienda.
//
// Regla que vive aquí: nombre, textos, contacto, nicho, categorías, modos de
// entrega, zona horaria y banderas de funciones. La usan la tienda
// (storefront/) y el panel (backoffice/): cambiarlo aquí cambia las dos apps.
//
// PRIORIDAD de cada valor (gana el primero que exista):
//   1. Variable de entorno NEXT_PUBLIC_* (lo que un emprendedor cambia en su
//      hosting, sin tocar código). Lista completa en VariablesMarca abajo.
//   2. El preset del nicho elegido con NEXT_PUBLIC_NICHO (packages/shared/nichos.ts):
//      eslogan, descripción, categorías y modos de entrega sugeridos.
//   3. Los valores por defecto de este archivo (VALORES_POR_DEFECTO).
//
// Ojo: Next.js copia las variables NEXT_PUBLIC_* dentro del código AL
// COMPILAR. Si cambias una en tu hosting, hay que volver a desplegar
// (redeploy) para que se vea. Por eso cada variable se lee escrita completa
// (process.env.NEXT_PUBLIC_ALGO): si se leyera con un nombre armado en tiempo
// de ejecución, Next no la encontraría.
//
// Los colores de la interfaz NO están aquí: viven como variables CSS en
// app/globals.css (--color-accent, --color-ink, ...).
//
// Si cambias esto, revisa docs/MAPA.md para ver a quién afecta.
// ============================================================

import { presetNicho, type PresetNicho } from './nichos.ts'
import { parsearModosEntrega, type ModoEntrega } from './entrega.ts'
import { marca, traducirSiEsDeFabrica, type Traductor } from './idiomas.ts'

// Variables que un emprendedor puede cambiar sin programar.
// (Las de Supabase, pago en línea, etc. se documentan en los .env.example.)
export interface VariablesMarca {
  NEXT_PUBLIC_NICHO?: string
  NEXT_PUBLIC_NOMBRE_NEGOCIO?: string
  NEXT_PUBLIC_ESLOGAN?: string
  NEXT_PUBLIC_CIUDAD?: string
  NEXT_PUBLIC_CORREO_CONTACTO?: string
  NEXT_PUBLIC_RAZON_SOCIAL?: string
  NEXT_PUBLIC_DOMICILIO?: string
  NEXT_PUBLIC_CORREO_PRIVACIDAD?: string
  NEXT_PUBLIC_ENTREGA?: string
  NEXT_PUBLIC_DIRECCION_TIENDA?: string
  NEXT_PUBLIC_COSTO_ENVIO?: string
}

// Valores por defecto (prioridad 3). Son de ejemplo: cámbialos con variables.
export const VALORES_POR_DEFECTO = {
  nombre: 'Tienda Abierta',
  ciudad: marca('Tu ciudad'),
  correoContacto: 'contacto@example.org',
  razonSocial: marca('Tu Negocio S.A. de C.V.'),
  domicilio: marca('Domicilio de tu negocio'),
  correoPrivacidad: 'privacidad@example.org',
  direccionTienda: marca('Pregunta la dirección de la tienda al confirmar tu pedido.'),
} as const

// Devuelve el texto de la variable si tiene algo escrito; si no, el respaldo.
function texto(valor: string | undefined, respaldo: string): string {
  const limpio = String(valor ?? '').trim()
  return limpio !== '' ? limpio : respaldo
}

// Arma la configuración completa a partir de las variables.
// Se exporta para poder probar la prioridad en site-config.test.ts.
export function construirSiteConfig(env: VariablesMarca) {
  const nicho: PresetNicho = presetNicho(env.NEXT_PUBLIC_NICHO)
  const nombre = texto(env.NEXT_PUBLIC_NOMBRE_NEGOCIO, VALORES_POR_DEFECTO.nombre)
  const modosEntrega: ModoEntrega[] = parsearModosEntrega(env.NEXT_PUBLIC_ENTREGA, nicho.entregaSugerida)

  return {
    // Nombre y textos generales
    name: nombre,
    shortName: nombre,
    tagline: texto(env.NEXT_PUBLIC_ESLOGAN, nicho.tagline),
    description: nicho.descripcion,
    city: texto(env.NEXT_PUBLIC_CIUDAD, VALORES_POR_DEFECTO.ciudad),

    // Contacto público
    contactEmail: texto(env.NEXT_PUBLIC_CORREO_CONTACTO, VALORES_POR_DEFECTO.correoContacto),

    // Nicho activo: decide categorías, secciones de producto y etiquetas.
    nicho,

    // Aviso de privacidad (LFPDPPP). Se muestra en /aviso-de-privacidad.
    // Quien opera la tienda es "responsable" de los datos: llena estas
    // variables y pide a un abogado que revise el texto antes de publicar.
    privacy: {
      legalName: texto(env.NEXT_PUBLIC_RAZON_SOCIAL, VALORES_POR_DEFECTO.razonSocial),
      address: texto(env.NEXT_PUBLIC_DOMICILIO, VALORES_POR_DEFECTO.domicilio),
      contactEmail: texto(env.NEXT_PUBLIC_CORREO_PRIVACIDAD, VALORES_POR_DEFECTO.correoPrivacidad),
      lastUpdated: '2026-12-18',
      // true mientras no se haya escrito la razón social: la página lo avisa
      esPlantilla: texto(env.NEXT_PUBLIC_RAZON_SOCIAL, '') === '',
    },

    // Entrega: qué modos están activos y datos para "recoger" y "envio".
    entrega: {
      modos: modosEntrega,
      direccionTienda: texto(env.NEXT_PUBLIC_DIRECCION_TIENDA, VALORES_POR_DEFECTO.direccionTienda),
      // Costo del envío nacional en PESOS tal como viene en la variable.
      // El valor final lo decide costoEnvioCents() (app_config gana).
      costoEnvioVariable: String(env.NEXT_PUBLIC_COSTO_ENVIO ?? '').trim(),
    },

    // Zona horaria de la tienda (fechas del panel y "pedidos de hoy").
    // utcOffset debe coincidir con timeZone. America/Mexico_City no tiene
    // horario de verano desde 2022, por eso es fijo -06:00.
    timeZone: 'America/Mexico_City',
    utcOffset: '-06:00',

    // Clave de localStorage del carrito
    cartStorageKey: 'tienda-abierta-cart',

    // Color por defecto para productos sin color propio
    defaultProductColor: '#6B7280',

    // Categorías que se muestran en la portada y en el formulario de productos.
    // `name` debe coincidir con la columna products.objective.
    categories: nicho.categorias,

    features: {
      // TODO(suscripciones): el modelo de datos tiene tablas de suscripciones,
      // pero no hay cobro recurrente ni creación de suscripciones en el checkout.
      // Mientras esté en false, el checkout cobra precio normal y la UI no
      // ofrece "suscripción".
      subscriptions: false,
    },

    // Se pintan con t()
    checkout: {
      successTitle: marca('Pedido recibido'),
      successMessage: marca('Te contactaremos para el pago.'),
      paymentNote: marca('Elige cómo prefieres pagar y te contactaremos para completar el pago.'),
      submitLabel: marca('Enviar pedido'),
    },
  }
}

// La configuración que usan las dos apps. Cada variable se escribe completa
// para que Next.js la pueda copiar al compilar (ver nota arriba).
export const siteConfig = construirSiteConfig({
  NEXT_PUBLIC_NICHO:             process.env.NEXT_PUBLIC_NICHO,
  NEXT_PUBLIC_NOMBRE_NEGOCIO:    process.env.NEXT_PUBLIC_NOMBRE_NEGOCIO,
  NEXT_PUBLIC_ESLOGAN:           process.env.NEXT_PUBLIC_ESLOGAN,
  NEXT_PUBLIC_CIUDAD:            process.env.NEXT_PUBLIC_CIUDAD,
  NEXT_PUBLIC_CORREO_CONTACTO:   process.env.NEXT_PUBLIC_CORREO_CONTACTO,
  NEXT_PUBLIC_RAZON_SOCIAL:      process.env.NEXT_PUBLIC_RAZON_SOCIAL,
  NEXT_PUBLIC_DOMICILIO:         process.env.NEXT_PUBLIC_DOMICILIO,
  NEXT_PUBLIC_CORREO_PRIVACIDAD: process.env.NEXT_PUBLIC_CORREO_PRIVACIDAD,
  NEXT_PUBLIC_ENTREGA:           process.env.NEXT_PUBLIC_ENTREGA,
  NEXT_PUBLIC_DIRECCION_TIENDA:  process.env.NEXT_PUBLIC_DIRECCION_TIENDA,
  NEXT_PUBLIC_COSTO_ENVIO:       process.env.NEXT_PUBLIC_COSTO_ENVIO,
})

export type SiteConfig = typeof siteConfig

// Los textos de la marca en el idioma de la pantalla. Lo que escribió el negocio
// en sus variables se respeta tal cual; solo se traducen los de fábrica.
export function textosMarca(t: Traductor['t'], config: SiteConfig = siteConfig) {
  const deFabrica = [config.nicho.tagline, ...Object.values(VALORES_POR_DEFECTO)]
  const traducir = (valor: string) => traducirSiEsDeFabrica(t, valor, deFabrica)
  return {
    eslogan: traducir(config.tagline),
    descripcion: t(config.description),
    ciudad: traducir(config.city),
    direccionTienda: traducir(config.entrega.direccionTienda),
    razonSocial: traducir(config.privacy.legalName),
    domicilio: traducir(config.privacy.address),
  }
}

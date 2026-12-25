import { createServiceClient } from '@/lib/supabase/server'
import { siteConfig } from '@tienda/shared/site-config'
import { ETIQUETA_MODO_ENTREGA } from '@tienda/shared/entrega'
import { urlBaseSitio } from '@tienda/shared/pagos-config'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

// ============================================================
// Lista de verificación de la instalación (página /instalar del panel).
//
// EXCEPCIÓN DOCUMENTADA: este es el único archivo, además de lib/auth.ts, que
// usa el cliente con service-role sin pasar por requireStaff(). Hace falta
// porque /instalar se abre ANTES de que exista cualquier cuenta del panel.
// Por eso aquí solo se hacen lecturas que devuelven sí/no o un conteo:
// nunca datos de clientes ni valores de variables.
// ============================================================

export type EstadoPaso = 'ok' | 'falta' | 'aviso'

export interface PasoVerificacion {
  titulo: string
  estado: EstadoPaso
  detalle: string
}

// Variables obligatorias de Supabase (solo se revisa si tienen algo escrito)
const VARIABLES_SUPABASE = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'] as const

// Tablas que crea la instalación (supabase/instalacion-completa.sql)
const TABLAS = [
  'products', 'product_variants', 'inventory', 'orders', 'order_items', 'customers',
  'addresses', 'coupons', 'delivery_zones', 'staff_profiles', 'app_config', 'cms_content',
] as const

const tiene = (nombre: string) => String(process.env[nombre] ?? '').trim() !== ''

export function supabaseConfigurado(): boolean {
  return VARIABLES_SUPABASE.every(tiene)
}

// ¿Ya existe una cuenta de administración activa? null = no se pudo revisar.
export async function existeAdmin(): Promise<boolean | null> {
  if (!supabaseConfigurado()) return null
  try {
    const db = createServiceClient()
    const { count, error } = await db
      .from('staff_profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'admin')
      .eq('is_active', true)
    if (error) return null
    return (count ?? 0) > 0
  } catch {
    return null
  }
}

// Revisa todo y devuelve la lista de pasos en el orden en que se instalan.
export async function revisarInstalacion(hayAdmin: boolean | null): Promise<PasoVerificacion[]> {
  const { t } = await leerTraductor()
  const pasos: PasoVerificacion[] = []

  // 1. Variables de Supabase
  const faltanVars = VARIABLES_SUPABASE.filter(v => !tiene(v))
  pasos.push({
    titulo: t('Variables de Supabase'),
    estado: faltanVars.length === 0 ? 'ok' : 'falta',
    detalle: faltanVars.length === 0
      ? t('Las tres variables de Supabase tienen valor.')
      : t('Faltan en el hosting del panel: {variables}.', { variables: faltanVars.join(', ') }),
  })

  // 2. Base de datos
  let zonasActivas: number | null = null
  if (faltanVars.length > 0) {
    pasos.push({ titulo: t('Base de datos'), estado: 'falta', detalle: t('No se puede revisar sin las variables de Supabase.') })
  } else {
    const db = createServiceClient()
    const faltanTablas: string[] = []
    for (const tabla of TABLAS) {
      // Solo importa si la consulta da error; el "as" evita que TypeScript
      // calcule el tipo de las 12 tablas a la vez (no cambia la consulta).
      const { error } = await db.from(tabla as 'products').select('*', { count: 'exact', head: true })
      if (error) faltanTablas.push(tabla)
    }
    // La migración 006 agrega columnas a orders: si no existen, falta la actualización
    const { error: error006 } = await db.from('orders').select('delivery_mode, shipping_cents').limit(1)

    if (faltanTablas.length === TABLAS.length) {
      pasos.push({
        titulo: t('Base de datos'),
        estado: 'falta',
        detalle: t('No se encontraron las tablas. Pega supabase/instalacion-completa.sql en Supabase > SQL Editor > Run.'),
      })
    } else if (faltanTablas.length > 0 || error006) {
      pasos.push({
        titulo: t('Base de datos'),
        estado: 'falta',
        detalle: faltanTablas.length > 0
          ? t('Faltan tablas: {tablas}. La instalación quedó a medias.', { tablas: faltanTablas.join(', ') })
          : t('Faltan columnas de la migración 006 (entrega y envío). Aplica las migraciones pendientes.'),
      })
    } else {
      pasos.push({ titulo: t('Base de datos'), estado: 'ok', detalle: t('Todas las tablas están creadas.') })
      const { count } = await db.from('delivery_zones').select('id', { count: 'exact', head: true }).eq('is_active', true)
      zonasActivas = count ?? 0
    }
  }

  // 3. Cuenta de administración
  pasos.push({
    titulo: t('Cuenta de administración'),
    estado: hayAdmin ? 'ok' : 'falta',
    detalle: hayAdmin === null
      ? t('No se pudo revisar (revisa la base de datos).')
      : hayAdmin ? t('Ya existe al menos una cuenta de administración.') : t('Todavía no hay ninguna. Créala con el formulario de abajo.'),
  })

  // 4. Clave de instalación
  pasos.push({
    titulo: t('Clave de instalación (CLAVE_INSTALACION)'),
    estado: hayAdmin ? (tiene('CLAVE_INSTALACION') ? 'aviso' : 'ok') : (tiene('CLAVE_INSTALACION') ? 'ok' : 'falta'),
    detalle: hayAdmin
      ? (tiene('CLAVE_INSTALACION') ? t('Ya no hace falta: puedes borrarla del hosting del panel.') : t('No está definida (ya no hace falta).'))
      : (tiene('CLAVE_INSTALACION') ? t('Definida. La necesitas para crear la primera cuenta.') : t('Defínela en el hosting del panel para poder crear la primera cuenta.')),
  })

  // 5. Nicho
  pasos.push({
    titulo: t('Tipo de negocio (nicho)'),
    estado: tiene('NEXT_PUBLIC_NICHO') ? 'ok' : 'aviso',
    detalle: tiene('NEXT_PUBLIC_NICHO')
      ? t('{nicho}. Usa el mismo NEXT_PUBLIC_NICHO en la tienda y en el panel.', { nicho: t(siteConfig.nicho.etiqueta) })
      : t('{nicho}. NEXT_PUBLIC_NICHO no está definido: se usa el genérico.', { nicho: t(siteConfig.nicho.etiqueta) }),
  })

  // 6. Entrega
  const modos = siteConfig.entrega.modos
  const faltanZonas = modos.includes('zonas') && zonasActivas === 0
  pasos.push({
    titulo: t('Modos de entrega'),
    estado: faltanZonas ? 'aviso' : 'ok',
    // Son oraciones completas, una tras otra
    detalle: [
      `${modos.map(m => t(ETIQUETA_MODO_ENTREGA[m])).join(', ')}.`,
      faltanZonas && t('Pendiente: no hay zonas de entrega dadas de alta (Configuración del panel).'),
      // Estas dos variables solo las lee la tienda, por eso no se revisan aquí
      modos.includes('recoger') && t('Escribe la dirección para recoger en NEXT_PUBLIC_DIRECCION_TIENDA de la tienda.'),
      modos.includes('envio') && t('El costo del envío se pone en Configuración o en NEXT_PUBLIC_COSTO_ENVIO de la tienda.'),
    ].filter(Boolean).join(' '),
  })

  // 7. Pago en línea (las llaves viven en la tienda: se lo preguntamos a ella)
  pasos.push(await revisarPagoEnLinea())

  // 8. Correo
  pasos.push({
    titulo: t('Correo (SMTP)'),
    estado: 'aviso',
    detalle: t('No se puede revisar desde aquí. Sin SMTP propio en Supabase, la confirmación de cuenta y la recuperación de contraseña no llegan a tus clientes (manual técnico, sección 6).'),
  })

  // 9. Aviso de privacidad
  pasos.push({
    titulo: t('Aviso de privacidad'),
    estado: siteConfig.privacy.esPlantilla ? 'aviso' : 'ok',
    detalle: siteConfig.privacy.esPlantilla
      ? t('Sigue siendo la plantilla: llena NEXT_PUBLIC_RAZON_SOCIAL, NEXT_PUBLIC_DOMICILIO y NEXT_PUBLIC_CORREO_PRIVACIDAD y pide a un abogado que lo revise.')
      : t('Con los datos de tu negocio. Recuerda que lo revise un abogado.'),
  })

  return pasos
}

// Pregunta a la tienda (NEXT_PUBLIC_SITE_URL) qué proveedor tiene y qué variables le faltan.
async function revisarPagoEnLinea(): Promise<PasoVerificacion> {
  const { t } = await leerTraductor()
  const titulo = t('Pago en línea (opcional)')
  const tienda = urlBaseSitio(process.env.NEXT_PUBLIC_SITE_URL)
  if (!tienda) {
    return { titulo, estado: 'aviso', detalle: t('Para revisarlo, define NEXT_PUBLIC_SITE_URL en el panel con la URL de tu tienda.') }
  }
  try {
    const res = await fetch(`${tienda}/api/pagos-en-linea/estado`, { cache: 'no-store', signal: AbortSignal.timeout(5_000) })
    if (!res.ok) throw new Error(String(res.status))
    const estado = (await res.json()) as { proveedor: string; listo: boolean; faltan: string[]; recomendadas: string[]; aviso: string | null }

    if (estado.proveedor === 'desactivado') {
      return { titulo, estado: estado.aviso ? 'aviso' : 'ok', detalle: estado.aviso ? t(estado.aviso) : t('Desactivado: la tienda te avisa de cada pedido y tú cobras por fuera.') }
    }
    if (!estado.listo) {
      return { titulo, estado: 'falta', detalle: t('{proveedor}: faltan en la tienda {variables}. Mientras tanto el pago en línea queda apagado.', { proveedor: estado.proveedor, variables: estado.faltan.join(', ') }) }
    }
    return {
      titulo,
      estado: estado.recomendadas.length > 0 ? 'aviso' : 'ok',
      detalle: estado.recomendadas.length > 0
        ? t('{proveedor}: listo. Recomendado: {variables}.', { proveedor: estado.proveedor, variables: estado.recomendadas.join(', ') })
        : t('{proveedor}: listo.', { proveedor: estado.proveedor }),
    }
  } catch {
    return { titulo, estado: 'aviso', detalle: t('No se pudo consultar la tienda en {tienda}. Revisa que esté desplegada y que la URL sea correcta.', { tienda }) }
  }
}

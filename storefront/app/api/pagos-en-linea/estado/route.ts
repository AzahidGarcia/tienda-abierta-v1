import { NextResponse } from 'next/server'
import { revisarConfigPagos } from '@tienda/shared/pagos-config'

// ============================================================
// Estado del pago en línea, para la lista de verificación de /instalar del panel.
//
// Devuelve SOLO el proveedor elegido y los NOMBRES de las variables que
// faltan (los mismos que ya están en la documentación pública). Nunca
// devuelve valores de llaves ni secretos.
// ============================================================

export const dynamic = 'force-dynamic'

export async function GET() {
  const estado = revisarConfigPagos(process.env)
  return NextResponse.json({
    proveedor: estado.proveedor,
    listo: estado.listo,
    faltan: estado.faltan,
    recomendadas: estado.recomendadas,
    aviso: estado.aviso,
  })
}

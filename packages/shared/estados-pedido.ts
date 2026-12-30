// ============================================================
// @tienda/shared/estados-pedido — por qué estados pasa un pedido.
//
// Regla que vive aquí: la lista de estados, sus nombres en pantalla y la
// tabla de transiciones permitidas.
//
// ⚠️ LA AUTORIDAD ES LA BASE DE DATOS. Quien de verdad cambia el estado es
// la función SQL cambiar_estado_pedido() (supabase/migrations/004_...).
// Esta copia en TypeScript solo sirve para la interfaz: decidir qué
// opciones mostrar en el panel. Si cambias la tabla de transiciones,
// cámbiala en LOS DOS lugares (aquí y en transicion_pedido_permitida()
// de la migración) o el panel ofrecerá botones que la BD va a rechazar.
// La prueba estados-pedido.test.ts fija la tabla esperada.
//
// Si cambias esto, revisa docs/MAPA.md para ver a quién afecta.
// ============================================================

import type { Database } from './database.types'
import { marca } from './idiomas.ts'

export type OrderStatus = Database['public']['Enums']['order_status_enum']

export const ORDER_STATUSES: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled']

// Se pintan con t(ORDER_STATUS_LABEL[estado])
export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending:   marca('Pendiente'),
  confirmed: marca('Confirmado'),
  preparing: marca('Preparando'),
  ready:     marca('Listo para entregar'),
  delivered: marca('Entregado'),
  cancelled: marca('Cancelado'),
}

// Transiciones permitidas: de cada estado, a cuáles se puede pasar.
// El flujo normal va hacia adelante; cancelar se permite hasta antes de entregar.
// "delivered" y "cancelled" son finales.
// (El inventario se descuenta/regresa automáticamente con un trigger, ver migración 003.)
export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending:   ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready:     ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
}

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to)
}

// El CLIENTE solo puede cancelar su propio pedido mientras está pendiente.
// Debe coincidir con la regla de cambiar_estado_pedido() en
// supabase/migrations/004_comando_cambiar_estado_pedido.sql (la autoridad).
export function clientePuedeCancelar(status: OrderStatus): boolean {
  return status === 'pending' && canTransition(status, 'cancelled')
}

// ============================================================
// @tienda/shared/dinero — cómo se guarda, se calcula y se muestra el dinero.
//
// Regla que vive aquí:
//   * En la base de datos TODO el dinero está en CENTAVOS (enteros).
//     $45.50 se guarda como 4550.
//   * En pantalla se muestra en pesos mexicanos con formatCurrency(centavos, locale).
//   * En los formularios del panel se escribe en PESOS y se convierte
//     con pesosToCents() antes de guardar.
//   * Los descuentos por porcentaje se redondean al centavo más cercano.
//
// Nadie más debería dividir o multiplicar por 100 a mano: si mañana cambia
// la moneda o el redondeo, solo se edita este archivo.
//
// Si cambias esto, revisa docs/MAPA.md para ver a quién afecta.
// ============================================================

// Moneda de la tienda. NO depende del idioma de la pantalla.
export const MONEDA = 'MXN'

// 4550 → "$45.50"
// `locale` es el del traductor (useIdioma() o leerTraductor()): cambia cómo se
// escribe el número, nunca la moneda. En inglés, 4550 → "MX$45.50".
export function formatCurrency(cents: number, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency', currency: MONEDA, minimumFractionDigits: 2,
  }).format(centsToPesos(cents))
}

// 4550 → 45.5  (para llenar un campo de formulario en pesos)
export function centsToPesos(cents: number): number {
  return cents / 100
}

// 45.5 → 4550  (lo que escribió el staff en pesos, listo para guardar)
// Se redondea para evitar errores de punto flotante (0.1 + 0.2...).
export function pesosToCents(pesos: number): number {
  return Math.round(pesos * 100)
}

// Cuánto es `porcentaje` % de un monto en centavos.
// Ejemplo: porcentajeDeCents(10000, 15) → 1500
export function porcentajeDeCents(cents: number, porcentaje: number): number {
  return Math.round(cents * (porcentaje / 100))
}

// Precio unitario con el descuento de suscripción aplicado.
// Ejemplo: precioConSuscripcion(5000, 15) → 4250
// Se usa en la ficha del producto, el carrito y "Mis suscripciones",
// para que las tres pantallas muestren exactamente el mismo número.
export function precioConSuscripcion(precioCents: number, descuentoPorcentaje: number): number {
  return Math.round(precioCents * (1 - descuentoPorcentaje / 100))
}

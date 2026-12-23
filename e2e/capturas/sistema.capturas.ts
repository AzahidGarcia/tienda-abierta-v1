// Capturas de la tienda y del panel con datos de ejemplo
// (supabase/seed.sql + scripts/manuales/datos-demo.sql).
import { test, expect } from '@playwright/test'
import { foto, centrar, esCelular, PANEL, entrarAlPanel, CLAVE_SEED, rest } from './ayuda'

test.describe.configure({ mode: 'serial' })

test('tienda: catálogo, ficha y carrito', async ({ page }, info) => {
  await page.goto('/')
  await foto(page, info, 'tienda-inicio')
  if (esCelular(info)) {
    await page.getByRole('button', { name: 'Menú' }).click()
    await foto(page, info, 'tienda-menu')
    await page.getByRole('button', { name: 'Menú' }).click()
  } else {
    await foto(page, info, 'tienda-inicio-completa', { completa: true })
  }

  await page.goto('/products')
  await foto(page, info, 'tienda-catalogo')

  await page.goto('/products/pan-masa-madre')
  await foto(page, info, 'tienda-ficha')
  if (!esCelular(info)) await foto(page, info, 'tienda-ficha-completa', { completa: true })

  await page.getByRole('button', { name: 'Agregar al carrito' }).click()
  await expect(page.getByRole('link', { name: 'Ir al checkout' })).toBeInViewport()
  await foto(page, info, 'tienda-carrito')
})

test('tienda: checkout y pedido', async ({ page }, info) => {
  // Carrito con dos productos
  for (const slug of ['pan-masa-madre', 'mermelada-fresa']) {
    await page.goto(`/products/${slug}`)
    await page.waitForLoadState('networkidle')
    await page.getByRole('button', { name: 'Agregar al carrito' }).click()
    await expect(page.getByRole('button', { name: /Carrito, [1-9]/ })).toBeAttached()
  }
  await page.goto('/checkout')
  await foto(page, info, 'checkout-1-vacio')

  await page.getByLabel('Nombre completo').fill('Carmen Ibarra Luna')
  await page.getByLabel('Correo electrónico').fill('carmen.ibarra@example.org')
  await page.getByLabel('Teléfono').fill('5500000007')

  // Entrega a domicilio en una zona
  await page.getByText('Entrega a domicilio', { exact: true }).click()
  await page.getByLabel('Calle').fill('Calle de los Olivos')
  await page.getByLabel('Número exterior').fill('27')
  await page.getByLabel('Zona de entrega').selectOption('Zona Centro')
  await page.getByLabel('Código postal').fill('06000')
  await centrar(page.getByLabel(esCelular(info) ? 'Número exterior' : 'Calle'))
  await foto(page, info, 'checkout-2-domicilio')

  // Envío a todo el país
  await page.getByText('Envío a todo el país', { exact: true }).click()
  await centrar(page.getByText('Envío a todo el país', { exact: true }))
  await foto(page, info, 'checkout-3-envio')

  // Recoger en tienda
  await page.getByText('Recoger en tienda', { exact: true }).click()
  await centrar(page.getByText('Recoger en tienda', { exact: true }))
  await foto(page, info, 'checkout-4-recoger')

  // Cupón
  await page.getByPlaceholder('CODIGO').fill('BIENVENIDA10')
  await page.getByRole('button', { name: 'Aplicar' }).click()
  await page.waitForTimeout(1500)
  await centrar(page.getByPlaceholder('CODIGO'))
  await foto(page, info, 'checkout-5-cupon')

  // Formas de pago
  await page.getByText('Pagar en línea ahora', { exact: true }).click()
  await centrar(page.getByText('Pagar en línea ahora', { exact: true }))
  await foto(page, info, 'checkout-6-pago-en-linea')
  await page.getByText('SPEI', { exact: true }).click()
  await centrar(page.getByText('SPEI', { exact: true }))
  await foto(page, info, 'checkout-7-te-contactamos')
  if (!esCelular(info)) await foto(page, info, 'checkout-completo', { completa: true })

  await page.getByRole('button', { name: / · / }).click()
  await expect(page.getByText(/quedó registrado/)).toBeVisible()
  // La página de confirmación conserva el desplazamiento del formulario: se regresa arriba
  await page.evaluate(() => window.scrollTo(0, 0))
  await foto(page, info, 'checkout-8-recibido')
})

test('tienda: páginas de pago y aviso', async ({ page }, info) => {
  test.skip(esCelular(info), 'basta en escritorio')
  await page.goto('/pago/gracias')
  await foto(page, info, 'pago-gracias')
  await page.goto('/pago/cancelado')
  await foto(page, info, 'pago-cancelado')
  await page.goto('/aviso-de-privacidad')
  await foto(page, info, 'aviso-privacidad')
})

test('tienda: cuenta de cliente', async ({ page }, info) => {
  await page.goto('/account/login')
  await foto(page, info, 'cuenta-login')
  if (!esCelular(info)) {
    await page.getByRole('button', { name: 'Crear cuenta' }).first().click()
    await foto(page, info, 'cuenta-crear')
    await page.goto('/account/recuperar')
    await foto(page, info, 'cuenta-recuperar')
    await page.goto('/account/login')
  }
  await page.waitForLoadState('networkidle')
  await page.getByLabel('Correo electrónico').fill('ana@example.org')
  await page.getByLabel('Contraseña').fill(CLAVE_SEED)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await page.waitForURL((u) => !u.pathname.startsWith('/account/login'))
  await foto(page, info, 'cuenta-inicio')

  await page.goto('/account/orders')
  await foto(page, info, 'cuenta-pedidos')
  await page.locator('a[href^="/account/orders/"]').first().click()
  await page.waitForURL(/\/account\/orders\/.+/)
  await foto(page, info, 'cuenta-pedido-detalle', { completa: !esCelular(info) })

  await page.goto('/account/profile')
  await foto(page, info, 'cuenta-perfil')
})

test('panel: entrar', async ({ page }, info) => {
  await page.goto(`${PANEL}/login`)
  await foto(page, info, 'panel-login')
  if (!esCelular(info)) {
    await page.goto(`${PANEL}/login/recuperar`)
    await foto(page, info, 'panel-recuperar')
  }
})

test('panel: pantallas del equipo', async ({ page }, info) => {
  await entrarAlPanel(page, 'admin@example.org', CLAVE_SEED)
  await page.goto(`${PANEL}/`)
  await foto(page, info, 'panel-inicio', { completa: !esCelular(info) })
  if (esCelular(info)) {
    await page.getByRole('button', { name: 'Abrir menú' }).click()
    await foto(page, info, 'panel-menu')
    await page.getByRole('button', { name: 'Cerrar menú' }).first().click()
  }

  await page.goto(`${PANEL}/orders`)
  await foto(page, info, 'panel-pedidos', { completa: !esCelular(info) })

  // Detalle del pedido que va "Preparando" (envío, cupón y pago en línea)
  const [pedido] = await rest('orders?status=eq.preparing&select=id&limit=1')
  await page.goto(`${PANEL}/orders/${pedido.id}`)
  await foto(page, info, 'panel-pedido-detalle', { completa: !esCelular(info) })

  await page.goto(`${PANEL}/products`)
  await foto(page, info, 'panel-productos', { completa: !esCelular(info) })

  await page.goto(`${PANEL}/inventory`)
  await foto(page, info, 'panel-inventario', { completa: !esCelular(info) })
  if (!esCelular(info)) {
    // Ventana para sumar o restar existencias (no se guarda nada)
    await page.getByRole('button', { name: 'Ajustar' }).first().click()
    await expect(page.getByText('Ajustar inventario', { exact: true })).toBeVisible()
    await page.getByPlaceholder(/Llegó nuevo pedido/).fill('Llegó producción nueva')
    await foto(page, info, 'panel-inventario-ajustar')
    await page.keyboard.press('Escape')
  }

  await page.goto(`${PANEL}/coupons`)
  await foto(page, info, 'panel-cupones')

  await page.goto(`${PANEL}/customers`)
  await foto(page, info, 'panel-clientes')

  if (esCelular(info)) {
    await page.goto(`${PANEL}/apariencia`)
    await foto(page, info, 'panel-apariencia')
    return
  }

  await page.goto(`${PANEL}/products/new`)
  await foto(page, info, 'panel-producto-nuevo', { completa: true })

  await page.goto(`${PANEL}/products`)
  await page.locator('a[href^="/products/"]:not([href="/products/new"])').first().click()
  await page.waitForURL(/\/products\/(?!new).+/)
  await foto(page, info, 'panel-producto-editar', { completa: true })

  await page.goto(`${PANEL}/coupons/new`)
  await foto(page, info, 'panel-cupon-nuevo', { completa: true })

  await page.goto(`${PANEL}/content`)
  await foto(page, info, 'panel-contenido', { completa: true })

  await page.goto(`${PANEL}/settings`)
  await foto(page, info, 'panel-configuracion', { completa: true })

  await page.goto(`${PANEL}/apariencia`)
  await foto(page, info, 'panel-apariencia', { completa: true })

  await page.goto(`${PANEL}/instalar`)
  await foto(page, info, 'panel-instalar-revision', { completa: true })
})

// El asistente de IA abierto con una pregunta y su respuesta. El panel de
// capturas corre con ASISTENTE_PROVEEDOR=demo: la respuesta es el texto fijo
// del modo de prueba y no se llama a ningún modelo. Corre en escritorio y celular.
test('panel: asistente de IA', async ({ page }, info) => {
  await entrarAlPanel(page, 'admin@example.org', CLAVE_SEED)
  await page.goto(`${PANEL}/orders`)
  // Esperar a que React tome el botón; si no, el clic no abre el panel
  await page.waitForLoadState('networkidle')

  await page.getByRole('button', { name: 'Asistente', exact: true }).click()
  const panel = page.getByTestId('asistente-panel')
  await expect(panel).toBeVisible()
  await panel.getByLabel('Escribe tu pregunta').fill('¿Cómo marco un pedido como entregado?')
  await panel.getByRole('button', { name: 'Enviar' }).click()
  await expect(panel.getByText(/Respuesta de prueba \(modo demo\)/)).toBeVisible()
  await foto(page, info, 'asistente')
})

// El editor de apariencia y la tienda con otros temas. Guarda temas de ejemplo
// y al final regresa al tema por defecto (borra la llave "apariencia").
test('panel: editor de apariencia y temas', async ({ page }, info) => {
  test.skip(esCelular(info), 'basta en escritorio')
  await entrarAlPanel(page, 'admin@example.org', CLAVE_SEED)
  await page.goto(`${PANEL}/apariencia`)
  await page.getByRole('button', { name: /^Bosque/ }).click()
  await foto(page, info, 'apariencia-1-tema')
  await page.getByLabel('Mostrar Categorías').uncheck()
  await page.getByRole('button', { name: 'Subir Productos' }).click()
  await page.getByRole('heading', { name: 'Secciones de la portada' }).scrollIntoViewIfNeeded()
  await foto(page, info, 'apariencia-2-portada')

  // Cada tema guardado, visto en la tienda
  for (const tema of ['Grafito', 'Bosque', 'Coral', 'Arena']) {
    await page.goto(`${PANEL}/apariencia`)
    await page.getByRole('button', { name: new RegExp(`^${tema}`) }).click()
    await page.getByRole('button', { name: 'Guardar cambios' }).click()
    await expect(page.getByText(/Apariencia guardada/)).toBeVisible()
    const id = tema.toLowerCase()
    // La tienda guarda la apariencia 10 segundos: se recarga hasta ver el tema nuevo
    await expect.poll(async () => {
      await page.goto('/')
      return page.locator('head style').first().textContent()
    }, { timeout: 40_000, intervals: [3_000] }).toContain(id === 'grafito' ? '47 91 211' : id === 'bosque' ? '63 107 79' : id === 'coral' ? '194 65 61' : '138 106 47')
    await foto(page, info, `tema-${id}`)
  }
  await rest('app_config?key=eq.apariencia', { method: 'DELETE' })
  // Espera a que la tienda vuelva al tema por defecto antes de las capturas de celular
  await expect.poll(async () => {
    await page.goto('/')
    return page.locator('head style').first().textContent()
  }, { timeout: 40_000, intervals: [3_000] }).toContain('180 83 42')
})

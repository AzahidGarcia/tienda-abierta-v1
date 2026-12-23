// Pruebas del asistente de IA: configuración, validación y la forma exacta
// de cada petición. No usan internet: solo revisan lo que se armaría.
// Corre con:  npm test  (desde la raíz)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  leerConfigAsistente, esProveedorLocal, validarMensajes, prepararHistorial,
  armarPeticion, leerRespuesta, respuestaDemo, instruccionesSistema, guiaDeRuta,
  LIMITES_ASISTENTE, MAX_TOKENS_POR_DEFECTO, type MensajeChat,
} from './asistente.ts'
import { PRESETS_NICHO } from './nichos.ts'

const pregunta: MensajeChat[] = [{ rol: 'usuario', texto: '¿Cómo cancelo un pedido?' }]

// ── Configuración ───────────────────────────────────────────

test('sin variables el asistente queda desactivado', () => {
  const c = leerConfigAsistente({})
  assert.equal(c.proveedor, 'desactivado')
  assert.equal(c.activo, false)
  assert.match(c.problema, /ASISTENTE_PROVEEDOR/)
})

test('un proveedor desconocido se toma como desactivado y lo explica', () => {
  const c = leerConfigAsistente({ ASISTENTE_PROVEEDOR: 'chatbot-x', ASISTENTE_MODELO: 'm' })
  assert.equal(c.proveedor, 'desactivado')
  assert.match(c.problema, /no se reconoce/)
})

test('demo no pide modelo ni llave', () => {
  const c = leerConfigAsistente({ ASISTENTE_PROVEEDOR: ' DEMO ' })
  assert.equal(c.proveedor, 'demo')
  assert.equal(c.activo, true)
})

test('openai necesita modelo pero no llave (modelos locales)', () => {
  assert.equal(leerConfigAsistente({ ASISTENTE_PROVEEDOR: 'openai' }).activo, false)
  const c = leerConfigAsistente({ ASISTENTE_PROVEEDOR: 'openai', ASISTENTE_MODELO: 'llama3.2', ASISTENTE_URL: 'http://localhost:11434/v1/' })
  assert.equal(c.activo, true)
  assert.equal(c.url, 'http://localhost:11434/v1')   // sin "/" al final
  assert.equal(c.llave, '')
})

test('anthropic y gemini necesitan llave', () => {
  for (const p of ['anthropic', 'gemini']) {
    const sin = leerConfigAsistente({ ASISTENTE_PROVEEDOR: p, ASISTENTE_MODELO: 'm' })
    assert.equal(sin.activo, false, p)
    assert.match(sin.problema, /ASISTENTE_LLAVE/)
    assert.equal(leerConfigAsistente({ ASISTENTE_PROVEEDOR: p, ASISTENTE_MODELO: 'm', ASISTENTE_LLAVE: 'k' }).activo, true, p)
  }
})

test('cada proveedor tiene su URL por defecto', () => {
  const base = { ASISTENTE_MODELO: 'm', ASISTENTE_LLAVE: 'k' }
  assert.equal(leerConfigAsistente({ ...base, ASISTENTE_PROVEEDOR: 'openai' }).url, 'https://api.openai.com/v1')
  assert.equal(leerConfigAsistente({ ...base, ASISTENTE_PROVEEDOR: 'anthropic' }).url, 'https://api.anthropic.com/v1')
  assert.equal(leerConfigAsistente({ ...base, ASISTENTE_PROVEEDOR: 'gemini' }).url, 'https://generativelanguage.googleapis.com/v1beta')
})

test('una URL sin http(s) no se acepta', () => {
  const c = leerConfigAsistente({ ASISTENTE_PROVEEDOR: 'openai', ASISTENTE_MODELO: 'm', ASISTENTE_URL: 'ftp://x' })
  assert.equal(c.activo, false)
})

test('ASISTENTE_MAX_TOKENS: por defecto 800 y se ignora un valor raro', () => {
  const base = { ASISTENTE_PROVEEDOR: 'demo' }
  assert.equal(leerConfigAsistente(base).maxTokens, MAX_TOKENS_POR_DEFECTO)
  assert.equal(leerConfigAsistente({ ...base, ASISTENTE_MAX_TOKENS: 'mucho' }).maxTokens, MAX_TOKENS_POR_DEFECTO)
  assert.equal(leerConfigAsistente({ ...base, ASISTENTE_MAX_TOKENS: '-5' }).maxTokens, MAX_TOKENS_POR_DEFECTO)
  assert.equal(leerConfigAsistente({ ...base, ASISTENTE_MAX_TOKENS: '1200' }).maxTokens, 1200)
})

test('proveedor local: localhost, red interna y demo sí; la nube no', () => {
  const con = (url: string) => leerConfigAsistente({ ASISTENTE_PROVEEDOR: 'openai', ASISTENTE_MODELO: 'm', ASISTENTE_URL: url })
  assert.equal(esProveedorLocal(con('http://localhost:11434/v1')), true)
  assert.equal(esProveedorLocal(con('http://127.0.0.1:1234/v1')), true)
  assert.equal(esProveedorLocal(con('http://192.168.1.20:8000/v1')), true)
  assert.equal(esProveedorLocal(con('http://ollama:11434/v1')), true)
  assert.equal(esProveedorLocal(con('https://openrouter.ai/api/v1')), false)
  assert.equal(esProveedorLocal(con('http://172.40.0.1/v1')), false)
  assert.equal(esProveedorLocal(leerConfigAsistente({ ASISTENTE_PROVEEDOR: 'demo' })), true)
  assert.equal(esProveedorLocal(leerConfigAsistente({ ASISTENTE_PROVEEDOR: 'gemini', ASISTENTE_MODELO: 'm', ASISTENTE_LLAVE: 'k' })), false)
})

// ── Validación ──────────────────────────────────────────────

test('acepta una conversación normal y limpia espacios', () => {
  const r = validarMensajes({ mensajes: [{ rol: 'usuario', texto: '  hola  ' }], ruta: '/orders/abc' })
  assert.deepEqual(r, { ok: true, mensajes: [{ rol: 'usuario', texto: 'hola' }], ruta: '/orders/abc' })
})

test('rechaza cuerpos y mensajes inválidos', () => {
  const malos: unknown[] = [
    null, 'texto', {}, { mensajes: [] },
    { mensajes: [{ rol: 'sistema', texto: 'x' }] },
    { mensajes: [{ rol: 'usuario', texto: '   ' }] },
    { mensajes: [{ rol: 'usuario', texto: 5 }] },
    { mensajes: [{ rol: 'usuario', texto: 'x'.repeat(LIMITES_ASISTENTE.textoMax + 1) }] },
    { mensajes: [{ rol: 'usuario', texto: 'hola' }, { rol: 'asistente', texto: 'hola' }] }, // último no es de la persona
    { mensajes: pregunta, ruta: 'x'.repeat(LIMITES_ASISTENTE.rutaMax + 1) },
    { mensajes: pregunta, ruta: 42 },
  ]
  for (const m of malos) assert.equal(validarMensajes(m).ok, false, JSON.stringify(m)?.slice(0, 80))
})

test('máximo 20 mensajes', () => {
  const muchos = Array.from({ length: LIMITES_ASISTENTE.mensajesMax + 1 }, (_, i) => ({ rol: i % 2 ? 'asistente' : 'usuario', texto: 'x' }))
  assert.equal(validarMensajes({ mensajes: muchos }).ok, false)
  assert.equal(validarMensajes({ mensajes: muchos.slice(0, LIMITES_ASISTENTE.mensajesMax - 1) }).ok, true)
})

test('una ruta que no empieza con "/" se cambia por "/"', () => {
  const r = validarMensajes({ mensajes: pregunta, ruta: 'https://otro.sitio' })
  assert.ok(r.ok && r.ruta === '/')
})

test('al proveedor solo van los últimos 12, empezando por la persona', () => {
  const largos: MensajeChat[] = Array.from({ length: 19 }, (_, i) => ({ rol: i % 2 ? 'asistente' : 'usuario', texto: `m${i}` }))
  const h = prepararHistorial(largos)
  assert.ok(h.length <= LIMITES_ASISTENTE.mensajesAlProveedor)
  assert.equal(h[0].rol, 'usuario')
  assert.equal(h[h.length - 1].texto, 'm18')
})

test('dos mensajes seguidos del mismo rol se juntan', () => {
  const h = prepararHistorial([{ rol: 'usuario', texto: 'a' }, { rol: 'usuario', texto: 'b' }])
  assert.deepEqual(h, [{ rol: 'usuario', texto: 'a\n\nb' }])
})

// ── Peticiones ──────────────────────────────────────────────

const historial: MensajeChat[] = [
  { rol: 'usuario', texto: 'hola' },
  { rol: 'asistente', texto: '¿En qué te ayudo?' },
  { rol: 'usuario', texto: '¿Qué es Pendiente?' },
]

test('openai: chat/completions, Bearer y mensaje de sistema', () => {
  const c = leerConfigAsistente({ ASISTENTE_PROVEEDOR: 'openai', ASISTENTE_MODELO: 'gpt-x', ASISTENTE_LLAVE: 'sk-1' })
  const { url, init } = armarPeticion(c, 'SISTEMA', historial)
  assert.equal(url, 'https://api.openai.com/v1/chat/completions')
  assert.equal(init.headers.Authorization, 'Bearer sk-1')
  const body = JSON.parse(init.body)
  assert.equal(body.model, 'gpt-x')
  assert.deepEqual(body.messages[0], { role: 'system', content: 'SISTEMA' })
  assert.deepEqual(body.messages.slice(1).map((m: { role: string }) => m.role), ['user', 'assistant', 'user'])
  assert.equal(body.max_completion_tokens, 800)   // la API oficial usa este nombre
})

test('openai compatible local: sin llave no manda Authorization y usa max_tokens', () => {
  const c = leerConfigAsistente({ ASISTENTE_PROVEEDOR: 'openai', ASISTENTE_MODELO: 'llama3.2', ASISTENTE_URL: 'http://localhost:11434/v1' })
  const { url, init } = armarPeticion(c, 'S', historial)
  assert.equal(url, 'http://localhost:11434/v1/chat/completions')
  assert.equal(init.headers.Authorization, undefined)
  assert.equal(JSON.parse(init.body).max_tokens, 800)
})

test('anthropic: /messages, x-api-key, versión, system aparte y max_tokens', () => {
  const c = leerConfigAsistente({ ASISTENTE_PROVEEDOR: 'anthropic', ASISTENTE_MODELO: 'claude-x', ASISTENTE_LLAVE: 'k-1' })
  const { url, init } = armarPeticion(c, 'SISTEMA', historial)
  assert.equal(url, 'https://api.anthropic.com/v1/messages')
  assert.equal(init.headers['x-api-key'], 'k-1')
  assert.equal(init.headers['anthropic-version'], '2023-06-01')
  const body = JSON.parse(init.body)
  assert.equal(body.system, 'SISTEMA')
  assert.equal(body.max_tokens, 800)
  assert.deepEqual(body.messages.map((m: { role: string }) => m.role), ['user', 'assistant', 'user'])
})

test('gemini: generateContent, x-goog-api-key, roles user/model y systemInstruction', () => {
  const c = leerConfigAsistente({ ASISTENTE_PROVEEDOR: 'gemini', ASISTENTE_MODELO: 'models/gemini-2.5-flash', ASISTENTE_LLAVE: 'g-1' })
  const { url, init } = armarPeticion(c, 'SISTEMA', historial)
  assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent')
  assert.equal(init.headers['x-goog-api-key'], 'g-1')
  const body = JSON.parse(init.body)
  assert.deepEqual(body.systemInstruction, { parts: [{ text: 'SISTEMA' }] })
  assert.deepEqual(body.contents.map((m: { role: string }) => m.role), ['user', 'model', 'user'])
  assert.equal(body.generationConfig.maxOutputTokens, 800)
})

test('la llave nunca va en la URL', () => {
  for (const p of ['openai', 'anthropic', 'gemini']) {
    const c = leerConfigAsistente({ ASISTENTE_PROVEEDOR: p, ASISTENTE_MODELO: 'm', ASISTENTE_LLAVE: 'SECRETA-123' })
    assert.ok(!armarPeticion(c, 'S', pregunta).url.includes('SECRETA-123'), p)
  }
})

test('demo y desactivado no arman peticiones', () => {
  assert.throws(() => armarPeticion(leerConfigAsistente({ ASISTENTE_PROVEEDOR: 'demo' }), 'S', pregunta))
  assert.throws(() => armarPeticion(leerConfigAsistente({}), 'S', pregunta))
})

// ── Respuestas ──────────────────────────────────────────────

test('lee el texto de cada proveedor', () => {
  assert.equal(leerRespuesta('openai', { choices: [{ message: { content: ' Hola ' } }] }), 'Hola')
  assert.equal(leerRespuesta('openai', { choices: [{ message: { content: [{ type: 'text', text: 'A' }, { type: 'text', text: 'B' }] } }] }), 'AB')
  assert.equal(leerRespuesta('anthropic', { content: [{ type: 'text', text: 'Hola' }, { type: 'text', text: ' Claude' }] }), 'Hola Claude')
  assert.equal(leerRespuesta('gemini', { candidates: [{ content: { parts: [{ text: 'Hola Gemini' }] } }] }), 'Hola Gemini')
})

test('una respuesta sin texto devuelve vacío (la ruta lo trata como error)', () => {
  assert.equal(leerRespuesta('openai', { error: { message: 'x' } }), '')
  assert.equal(leerRespuesta('anthropic', { content: [{ type: 'tool_use' }] }), '')
  assert.equal(leerRespuesta('gemini', { candidates: [] }), '')
  assert.equal(leerRespuesta('openai', null), '')
})

test('la respuesta demo avisa que es de prueba y repite la pregunta recortada', () => {
  const r = respuestaDemo('¿Cómo registro un pago?')
  assert.match(r, /prueba/)
  assert.match(r, /¿Cómo registro un pago\?/)
  assert.ok(respuestaDemo('x'.repeat(1000)).length < 500)
})

// ── Instrucciones ───────────────────────────────────────────

test('las instrucciones llevan nombre, nicho y la ayuda de la pantalla actual', () => {
  const s = instruccionesSistema({ nombre: 'Mi Tienda', nicho: PRESETS_NICHO.ropa, ruta: '/orders/123' })
  assert.match(s, /Mi Tienda/)
  assert.match(s, /Ropa y accesorios/)
  assert.match(s, new RegExp(PRESETS_NICHO.ropa.nombreVariante))
  assert.match(s, /pantalla "Pedidos"/)
  assert.match(s, /No tienes acceso a la base de datos/)
})

test('la guía elige la sección más específica de la ruta', () => {
  assert.equal(guiaDeRuta('/').titulo, 'Panel de control')
  assert.equal(guiaDeRuta('/coupons/new').ruta, '/coupons')
  assert.equal(guiaDeRuta('/ruta-que-no-existe').ruta, '/')
  assert.equal(guiaDeRuta('/ordersx').ruta, '/')
})

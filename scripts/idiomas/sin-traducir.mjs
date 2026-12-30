#!/usr/bin/env node
/**
 * sin-traducir.mjs — busca texto visible que no pasa por el traductor.
 *
 *   node scripts/idiomas/sin-traducir.mjs     # termina con error si encuentra algo
 *
 * Qué revisa en la tienda, el panel y packages/shared:
 *   1. Texto escrito directo en JSX:  <p>Hola</p>
 *   2. Atributos que se leen (aria-label, title, placeholder, alt y las
 *      propiedades de nuestros componentes): label="Hola"
 *   3. Cualquier otro texto fijo que parezca frase o etiqueta (empieza con
 *      mayúscula, o trae espacios y palabras) fuera de t(), tn() o marca().
 *   4. El idioma fijo 'es-MX' en fechas y números.
 * No cuentan los registros técnicos: console.*, new Error(...) y comentarios.
 */
import { pathToFileURL } from 'node:url'
import { archivosDeCodigo, leerArbol, nombreLlamada, ts } from './extrae-textos.mjs'

// Excepciones: nombres propios y valores que no son texto para la gente.
// Cada una con su razón. Si agregas otra, que sea porque de verdad no se traduce.
const NO_SE_TRADUCEN = new Set([
  // Marcas y nombres propios
  'Stripe', 'Mercado Pago', 'MercadoPago', 'PayPal', 'SPEI', 'OXXO', 'Visa / Mastercard', 'SKU', 'Tienda Abierta',
  'Plus Jakarta Sans', 'Inter', 'Manrope', 'Space Grotesk', 'Fraunces', 'DM Serif Display', 'Lora',
  // Ejemplos de códigos, correos y direcciones que se escriben igual en cualquier idioma
  'VERANO20', 'PROD-001', '3B', 'tu@email.com',
  // Muestra de letras en el selector de fuentes
  'Aa Bb 123',
])
const EXCEPCIONES_POR_ARCHIVO = {
  // Lo lee el proveedor de pagos (Stripe o Mercado Pago), no una persona
  'storefront/app/api/pagos-en-linea/aviso/route.ts': [/^Pago en línea desactivado$/, /^Firma inválida$/, /^Error interno$/],
  // Solo sale en el registro del servidor
  'backoffice/app/api/asistente/route.ts': [/^no respondió en … s$/],
  // Motivos técnicos que solo salen en el registro del servidor
  'packages/shared/firmas-pago.ts': [/./],
  // Instrucciones para el modelo de IA. La guía de pantallas sí se traduce, y se le pide responder en el idioma activo
  'packages/shared/asistente.ts': [/^(Eres|Ayudas|La cuenta|La persona|Tipo de negocio|Las variantes|Secciones del panel|Reglas|Seguridad|- |Si te piden|responde que|administración \(|personal del equipo|español$)/],
  // Valores que se GUARDAN en la base: deben ser iguales en cualquier idioma
  'backoffice/components/products/product-form.tsx': [/^Única$/],
  'backoffice/app/actions/apariencia.ts': [/^Apariencia de la tienda$/],
  'backoffice/app/actions/settings.ts': [/^Costo de envío nacional \(centavos\)$/, /^Idioma general de la plataforma$/],
  // Nombres de los idiomas: cada uno en el suyo
  'packages/shared/idiomas.ts': [/./],
  'packages/shared/idiomas-react.tsx': [/^Pseudo \(prueba\)$/],
}

const ATRIBUTOS = new Set(['aria-label', 'title', 'placeholder', 'alt', 'label', 'etiqueta', 'titulo', 'ayuda'])
const ATRIBUTOS_TECNICOS = new Set(['className', 'href', 'src', 'd', 'viewBox', 'id', 'key', 'name', 'type', 'autoComplete', 'data-testid', 'style', 'rel'])
const LLAMADAS_TRADUCTOR = new Set(['t', 'tn', 'marca', 'textoDe'])
const HAY_PALABRA = /\p{L}{2,}/u
// "Guardar", "¿Seguro…", "Sin costo" o varias palabras en minúscula con español
const PARECE_TEXTO = /^[^\p{L}]*\p{Lu}\p{Ll}+|\p{Ll}{2,}[ ,.:]+\p{Ll}{2,}.*[áéíóúñ¿¡.]|^\p{L}+.*[áéíóúñ]/u

function esTecnico(texto) {
  return /^[\w-]+\/[\w-]+/.test(texto)          // rutas y tipos MIME
    || /(^| )(text|bg|border|px|py|w|h|flex|rounded)-/.test(texto)   // clases de Tailwind
    || /^(https?:|\/|#|--|\.)/.test(texto)
    || /^[A-Z][\w]*(-[A-Z]?\w+)+$/.test(texto)  // cabeceras HTTP
    || /^(Escape|Enter|Bearer|Content|Authorization|Origin|Invalid login)\b/.test(texto)
}

/** ¿El nodo está dentro de t(), de un registro técnico o de algo que no se pinta? */
function estaCubierto(nodo) {
  for (let n = nodo.parent, hijo = nodo; n; hijo = n, n = n.parent) {
    if (ts.isCallExpression(n) && n.arguments.includes(hijo)) {
      if (LLAMADAS_TRADUCTOR.has(nombreLlamada(n))) return true
      if (n.expression.getText().startsWith('console.')) return true
      if (/^(avisarUnaVez|rollback|createContext|select|includes|startsWith|test|fetch|get|set|eq|order)$/.test(nombreLlamada(n))) return true
    }
    if (ts.isNewExpression(n) && /Error$/.test(n.expression.getText())) return true
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n) || ts.isTypeNode(n)) return true
    if (ts.isJsxAttribute(n)) return ATRIBUTOS_TECNICOS.has(n.name.getText())
    if (ts.isCaseClause(n) && n.expression === hijo) return true
    if (ts.isElementAccessExpression(n) && n.argumentExpression === hijo) return true
    if (ts.isBinaryExpression(n) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(n.operatorToken.kind)) return true
    if (ts.isPropertyAssignment(n) && n.name === hijo) return true
    if (ts.isFunctionLike(n) || ts.isJsxElement(n)) return false
  }
  return false
}

export function buscarSinTraducir() {
  const hallazgos = []
  for (const archivo of archivosDeCodigo()) {
    const arbol = leerArbol(archivo)
    const permitidas = EXCEPCIONES_POR_ARCHIVO[archivo] ?? []

    const revisar = (nodo, texto, siempre) => {
      const limpio = texto.replace(/\s+/g, ' ').trim()
      if (!HAY_PALABRA.test(limpio) || NO_SE_TRADUCEN.has(limpio) || permitidas.some(r => r.test(limpio))) return
      if (!siempre && (!PARECE_TEXTO.test(limpio) || esTecnico(limpio))) return
      const { line } = arbol.getLineAndCharacterOfPosition(nodo.getStart())
      hallazgos.push({ archivo, linea: line + 1, texto: limpio })
    }

    const visitar = (nodo) => {
      if (ts.isJsxText(nodo)) revisar(nodo, nodo.text, true)
      else if (ts.isStringLiteral(nodo) || ts.isNoSubstitutionTemplateLiteral(nodo)) {
        if (nodo.text === 'es-MX' && archivo !== 'packages/shared/idiomas.ts') revisar(nodo, 'idioma fijo es-MX', true)
        else if (!estaCubierto(nodo)) {
          const atributo = ts.isJsxAttribute(nodo.parent) ? nodo.parent.name.getText() : ''
          revisar(nodo, nodo.text, ATRIBUTOS.has(atributo))
        }
      } else if (ts.isTemplateExpression(nodo) && !estaCubierto(nodo)) {
        const texto = nodo.head.text + nodo.templateSpans.map(s => `…${s.literal.text}`).join('')
        const atributo = ts.isJsxExpression(nodo.parent) && ts.isJsxAttribute(nodo.parent.parent) ? nodo.parent.parent.name.getText() : ''
        revisar(nodo, texto, ATRIBUTOS.has(atributo))
      }
      ts.forEachChild(nodo, visitar)
    }
    visitar(arbol)
  }
  return hallazgos
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const hallazgos = buscarSinTraducir()
  for (const h of hallazgos) console.log(`${h.archivo}:${h.linea}  ${h.texto}`)
  console.log(hallazgos.length === 0 ? 'Todo el texto visible pasa por el traductor.' : `\n${hallazgos.length} textos sin traducir.`)
  process.exitCode = hallazgos.length === 0 ? 0 : 1
}

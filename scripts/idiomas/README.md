# Idiomas

El español es el original. Cada traducción vive en su lugar:

| Original | Traducción |
|---|---|
| `README.md` | `README.<idioma>.md` |
| `docs/x/y.md` | `docs/<idioma>/x/y.md` |

Idiomas: `en`, `zh-CN`, `ja`, `pt-BR` y `de`. Los documentos que se traducen están en `documentos.json`.

- **Revisar:** `node scripts/idiomas/revisa-idiomas.mjs`. Compara cada traducción con el original: comandos, rutas, enlaces, tablas, diagramas y anclas deben coincidir. También avisa si el original cambió después de traducir.
- **Traducir o actualizar:** copia los enlaces tal como están en el original y corre `node scripts/idiomas/revisa-idiomas.mjs docs/ja/x.md --sellar`: pone la barra de idiomas y acomoda los enlaces.
- **Vocabulario:** `glosario/<idioma>.json`. Úsalo para que las palabras sean las mismas en todo el proyecto.

Se tradujeron con ayuda de IA y falta que las lea una persona nativa. Si algo suena raro, abre un issue con la corrección.

## Pantallas

La tienda y el panel usan el mismo traductor (`packages/shared/idiomas.ts`) y los mismos catálogos (`packages/shared/idiomas/<LANG>.json`). La clave de cada texto es el texto en español; si falta la traducción, sale el español.

### En el código

```tsx
const { t, tn, locale } = useIdioma()             // componentes 'use client'
const { t, tn, locale } = await leerTraductor()   // páginas, acciones y rutas

t('Guardar cambios')
t('Faltan {n} piezas', { n })                     // variables, nunca `${}` ni pedazos sumados
t('Estado', undefined, 'dirección')               // mismo texto, otro sentido
tn(n, '{n} pedido', '{n} pedidos')                // singular y plural
conPartes(t('Tu pedido <1>{numero}</1> quedó registrado.', { numero }), { 1: texto => <strong>{texto}</strong> })
formatCurrency(centavos, locale)                  // la moneda siempre es la de la tienda
```

- Listas constantes fuera de una función: `marca('Pendiente')` y, al pintar, `t(ETIQUETA[estado])`. Con contexto, el mismo en los dos lados.
- Título de la pestaña: `export const generateMetadata = tituloTraducido(marca('Mis pedidos'))`.
- Nunca guardes ni compares un texto traducido. En la base, las categorías y la variante "Única" siguen en español; solo se traduce su etiqueta (`etiquetaCategoria`).
- Lo que escribe la gente (productos, notas, contenido del panel) no se traduce.

### Para traducir

```bash
npm run idiomas:extrae                                    # actualiza textos.json (clave → archivos donde sale)
node scripts/idiomas/extrae-textos.mjs --faltan ja        # lo que falta, listo para llenar
node scripts/idiomas/revisa-textos.mjs --ordena           # deja los catálogos en orden alfabético
npm run idiomas:revisa                                    # catálogos, y texto que no pasa por el traductor
```

En el catálogo, en orden alfabético:

```json
{
  "Estado||dirección": "State",
  "Faltan {n} piezas": "{n} pieces missing",
  "{n} pedido": { "one": "{n} order", "other": "{n} orders" }
}
```

En los plurales la clave es el singular; japonés y chino solo llevan `other`. No cambies las `{variables}` ni las marcas `<1>`. `es-419`, `en-GB` y `pt-PT` solo traen lo distinto: `en-GB` hereda de `en` y `pt-PT` de `pt-BR`.

Para agregar un idioma: `IDIOMAS` en `idiomas.ts`, su `.json`, el import en `idiomas-catalogos.ts` y una migración nueva que amplíe el `CHECK` de la tabla `idioma_usuario` (una prueba de `idiomas.test.ts` avisa si no coinciden).

### Qué idioma se usa

El guardado en la cuenta de la persona (tabla `idioma_usuario`; el proxy lo copia a la cookie y lo revisa cada 10 min con la cookie `idioma_sync`); si no, el del selector (cookie `idioma`); si no, el idioma general de Panel → Configuración (`app_config.idioma_general`); si no, el de la variable `IDIOMA_POR_DEFECTO`; si no, `es-MX`. En código: `elegirIdioma(cookie, general, process.env.IDIOMA_POR_DEFECTO)`. No se deduce del navegador. El aviso de Slack va en el idioma general (`traductorGeneral()`); los correos de cuenta, en el de la instalación, porque su plantilla es una sola (`docs/correos/README.md`).

### Modo de prueba

En desarrollo (`npm run dev:tienda`) el selector tiene "Pseudo (prueba)": alarga los textos 35 % y los acentúa entre corchetes. Lo que se vea sin corchetes no pasa por el catálogo, o lo escribió una persona.

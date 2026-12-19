#!/usr/bin/env node
/**
 * generar-sql.mjs: Junta todas las migraciones en UN solo archivo para
 * instalar la base de datos sin programar (copiar, pegar y Run en Supabase).
 *
 * Lee supabase/migrations/*.sql en orden (001, 002, ...) y escribe
 * supabase/instalacion-completa.sql con un encabezado de instrucciones.
 *
 * Uso:
 *   node scripts/instalacion/generar-sql.mjs           # escribe el archivo
 *   node scripts/instalacion/generar-sql.mjs --check   # falla (exit 1) si está desactualizado (para CI)
 *
 * Si agregas una migración, corre `npm run sql:instalacion` y sube el archivo
 * generado en el mismo commit.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const carpeta = path.join(raiz, 'supabase', 'migrations')
const destino = path.join(raiz, 'supabase', 'instalacion-completa.sql')

// Orden por nombre: 001_..., 002_..., así se aplican igual que con la CLI de Supabase
const archivos = fs.readdirSync(carpeta).filter(f => f.endsWith('.sql')).sort()

const encabezado = `-- ============================================================
-- INSTALACIÓN COMPLETA DE LA BASE DE DATOS (archivo generado)
--
-- Cómo usarlo:
--   Pega TODO este archivo en Supabase > SQL Editor > Run, UNA sola vez,
--   en un proyecto NUEVO. Debe terminar sin errores ("Success").
--
--   * No lo corras dos veces sobre la misma base.
--   * No trae datos de ejemplo (esos están en supabase/seed.sql, solo para pruebas).
--   * Después abre la página /instalar de tu panel para crear la primera
--     cuenta de administración.
--
-- NO edites este archivo a mano: se genera con
--   npm run sql:instalacion
-- a partir de supabase/migrations/ (${archivos.length} migraciones: ${archivos[0]} … ${archivos[archivos.length - 1]}).
-- ============================================================
`

const partes = archivos.map(nombre => {
  const contenido = fs.readFileSync(path.join(carpeta, nombre), 'utf8').trimEnd()
  return `\n\n-- ############################################################\n-- ## Migración: ${nombre}\n-- ############################################################\n\n${contenido}\n`
})

const resultado = encabezado + partes.join('')

if (process.argv.includes('--check')) {
  const actual = fs.existsSync(destino) ? fs.readFileSync(destino, 'utf8') : ''
  if (actual !== resultado) {
    console.error('supabase/instalacion-completa.sql está desactualizado. Corre `npm run sql:instalacion` y súbelo junto con tu cambio.')
    process.exit(1)
  }
  console.log('supabase/instalacion-completa.sql al día.')
} else {
  fs.writeFileSync(destino, resultado)
  console.log(`Escribí supabase/instalacion-completa.sql (${archivos.length} migraciones).`)
}

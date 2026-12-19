// Configuración de ESLint en formato "flat config" (ESLint 9+).
// Reemplaza al antiguo .eslintrc.json; `next lint` ya no existe en Next 16,
// así que el script "lint" de package.json corre `eslint .` directamente.
import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'

const eslintConfig = defineConfig([
  // Mismas reglas que antes: "next/core-web-vitals"
  ...nextVitals,
  // Carpetas generadas que no se revisan
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
])

export default eslintConfig

// El host de Supabase sale de NEXT_PUBLIC_SUPABASE_URL al momento del build,
// así no queda ningún proyecto fijo en el código.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
// Se respeta el protocolo de la URL: https en Supabase en la nube, http en un
// Supabase local o propio sin certificado (si no, el navegador bloquea el login).
let supabaseHost = ''
let supabaseHostname = ''
let supabaseSeguro = true
try {
  if (supabaseUrl) {
    const url = new URL(supabaseUrl)
    supabaseHost = url.host            // con puerto, p. ej. 127.0.0.1:54321
    supabaseHostname = url.hostname    // sin puerto
    supabaseSeguro = url.protocol !== 'http:'
  }
} catch {
  console.warn('[next.config] NEXT_PUBLIC_SUPABASE_URL no es una URL válida')
}

const isDev = process.env.NODE_ENV !== 'production'

// 'unsafe-eval' solo hace falta en desarrollo (React Refresh); en producción no.
const scriptSrc = ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : [])]
const supabaseHttp = supabaseHost ? [`${supabaseSeguro ? 'https' : 'http'}://${supabaseHost}`] : []
const supabaseWs = supabaseHost ? [`${supabaseSeguro ? 'wss' : 'ws'}://${supabaseHost}`] : []

/** @type {{ key: string, value: string }[]} */
const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control',   value: 'on' },
  { key: 'X-Frame-Options',          value: 'DENY' },
  { key: 'X-Content-Type-Options',   value: 'nosniff' },
  { key: 'Referrer-Policy',          value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy',       value: 'camera=(), microphone=(), geolocation=()' },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      `script-src ${scriptSrc.join(' ')}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      ["img-src 'self' data:", ...supabaseHttp].join(' '),
      ["connect-src 'self'", ...supabaseHttp, ...supabaseWs].join(' '),
      "frame-ancestors 'none'",
    ].join('; '),
  },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  // packages/shared es TypeScript sin compilar: Next lo compila junto con la app.
  transpilePackages: ['@tienda/shared'],
  images: {
    remotePatterns: supabaseHostname ? [{ protocol: supabaseSeguro ? 'https' : 'http', hostname: supabaseHostname }] : [],
  },
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }]
  },
}

export default nextConfig

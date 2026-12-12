// Host do projeto Supabase, lido da mesma variável usada pelo app: trocar de
// projeto não exige editar este arquivo
function getSupabaseHostname() {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').hostname
  } catch {
    console.warn(
      'NEXT_PUBLIC_SUPABASE_URL ausente ou inválida: fotos do Storage não serão liberadas'
    )
    return null
  }
}

const supabaseHostname = getSupabaseHostname()

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Só vale no `next dev`: libera o app aberto por um túnel https (cloudflared
  // ou encaminhamento de porta do VS Code), necessário para testar a câmera do
  // scanner no celular
  // DEV_LAN_HOST vem do `npm run dev:https` (IP da rede local, ex.: 192.168.0.3)
  allowedDevOrigins: [
    '*.trycloudflare.com',
    '*.devtunnels.ms',
    '*.loca.lt',
    ...(process.env.DEV_LAN_HOST ? [process.env.DEV_LAN_HOST] : []),
  ],
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            // SAMEORIGIN: em telas grandes o próprio site carrega o app numa moldura
            value: 'SAMEORIGIN',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/javascript; charset=utf-8',
          },
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
          {
            key: 'Content-Security-Policy',
            // connect-src libera o Storage: o service worker busca e guarda as
            // fotos dos produtos, e sem isso o navegador bloqueia (foto quebrada)
            value: `default-src 'self'; script-src 'self'; connect-src 'self'${
              supabaseHostname ? ` https://${supabaseHostname}` : ''
            }`,
          },
        ],
      },
    ];
  },
  images: {
    // Sem otimização da Vercel: o plano grátis estoura a cota e responde 402.
    // As fotos já são comprimidas no upload, então vêm direto do Storage
    unoptimized: true,
    // Só as fotos públicas do Storage do projeto (avatars e products)
    remotePatterns: supabaseHostname
      ? [
          {
            protocol: 'https',
            hostname: supabaseHostname,
            port: '',
            pathname: '/storage/v1/object/public/**',
          },
        ]
      : [],
  },
};

export default nextConfig;

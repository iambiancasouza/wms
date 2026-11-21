import type { Metadata, Viewport } from 'next'
import { Inter, Poppins } from 'next/font/google'
import './globals.css'
import ClientLayout from '@/components/layout/ClientLayout'
import { DESKTOP_SHELL_QUERY } from '@/lib/frame'
import { SPLASH_SEEN_KEY } from '@/lib/splash'
import { Analytics } from "@vercel/analytics/next"
import {
  SITE_ALTERNATE_NAMES,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL
} from '@/lib/site'

const inter = Inter({ subsets: ['latin'] })
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins'
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: '/icons/icon-512x512.png',
        width: 512,
        height: 512,
        alt: `Logo do ${SITE_NAME}`
      }
    ]
  },
  twitter: {
    card: 'summary',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/icons/icon-512x512.png']
  },
  icons: {
    icon: [
      { url: '/icons/favicon-16.png', type: 'image/png', sizes: '16x16' },
      { url: '/icons/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/icons/favicon-48.png', type: 'image/png', sizes: '48x48' },
      { url: '/icons/favicon.png', type: 'image/png', sizes: '256x256' }
    ],
    apple: '/icons/apple-touch-icon.png'
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'WMS'
  }
}

// Dados estruturados: informam ao Google o nome do site e as variações aceitas
const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAMES,
  url: `${SITE_URL}/`
}

export const viewport: Viewport = {
  themeColor: '#f0f5ed',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover'
}

export default function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        className={`${inter.className} ${poppins.variable} antialiased w-full bg-[#f0f5ed]`}
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        {/* Tela grande, janela principal: marca o <html> antes de o app aparecer,
            para o CSS esconder a versão de celular até a moldura carregar
            (evita a "piscada" da tela anterior) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if(window.self===window.top&&window.matchMedia('${DESKTOP_SHELL_QUERY}').matches)document.documentElement.dataset.desktopShell='1'`
          }}
        />
        {/* Splash já vista nesta sessão: marca o <html> antes da primeira pintura,
            para ela não piscar ao recarregar a página */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem('${SPLASH_SEEN_KEY}'))document.documentElement.dataset.splashSeen='1'}catch(e){}`
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />

        <ClientLayout>
          <div className="w-full flex flex-col">{children}</div>
        </ClientLayout>

        <Analytics />
      </body>
    </html>
  )
}

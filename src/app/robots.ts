import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Áreas que exigem login não têm conteúdo para o Google
      disallow: [
        '/collection',
        '/favorites',
        '/routines',
        '/profile',
        '/auth/callback',
        '/auth/confirm',
        '/auth/reset-password'
      ]
    },
    sitemap: `${SITE_URL}/sitemap.xml`
  }
}

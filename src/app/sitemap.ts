import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

// Só páginas públicas; as demais exigem login (ver middleware.ts)
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      changeFrequency: 'weekly',
      priority: 1
    },
    {
      url: `${SITE_URL}/auth/sign-up`,
      changeFrequency: 'monthly',
      priority: 0.6
    },
    {
      url: `${SITE_URL}/auth/login`,
      changeFrequency: 'monthly',
      priority: 0.5
    }
  ]
}

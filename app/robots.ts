import type { MetadataRoute } from 'next'
import { site } from '@/lib/site'
import { deployment } from '@/lib/deployment'

export default function robots(): MetadataRoute.Robots {
  // Permit crawlers to see the noindex header. Do not advertise a preview sitemap.
  if (deployment().mode !== 'production') return { rules: { userAgent: "*", allow: "/" } }
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${site.url}/sitemap.xml`,
  }
}

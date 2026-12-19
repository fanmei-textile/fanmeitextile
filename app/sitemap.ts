import { languages } from '@/lib/markets'
import { buyingGuides } from '@/lib/buying-guides'
import type { MetadataRoute } from 'next'
import { products } from '@/lib/products'
import { realProductSeries } from '@/lib/real-series'
import { site } from '@/lib/site'
import { deployment } from '@/lib/deployment'

export default function sitemap(): MetadataRoute.Sitemap {
  if (deployment().mode !== 'production') return []
  const routes = ['', '/products', '/sample-based-customization', '/guides/pvc-leather-thickness-guide', '/about', '/factory', '/contact', '/rfq', '/catalog', '/guides', '/privacy']
  return [
    ...routes.map((route, index) => ({
      url: `${site.url}${route}`,
      changeFrequency: index === 0 ? 'weekly' as const : 'monthly' as const,
      priority: index === 0 ? 1 : route === '/products' ? 0.9 : 0.7,
    })),
    ...Object.values(languages).map(path => ({ url: site.url + path })),
    ...buyingGuides.map(guide => ({ url: `${site.url}/guides/${guide.slug}` })),
    ...products.map((product) => ({
      url: `${site.url}/products/${product.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...realProductSeries.map((series) => ({
      url: `${site.url}/products/series/${series.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ]
}

import { buyingGuides } from './buying-guides'
import { products } from './products'
import { realProductSeries } from './real-series'

const productPaths = [...products.map(p => '/products/' + p.slug), ...realProductSeries.map(p => '/products/series/' + p.slug)]
export const publicPaths = ['/', '/products', '/catalog', '/contact', '/rfq', '/guides', '/guides/pvc-leather-thickness-guide', '/about', '/factory', '/privacy', '/sample-based-customization', ...productPaths, ...buyingGuides.map(guide => '/guides/' + guide.slug)]
export const analyticsPath = (path: string) => publicPaths.includes(path) ? path : '/'
export const analyticsProduct = (value: string) => (
  [...products, ...realProductSeries].find(p => [p.slug, p.name].includes(value))?.slug ||
  realProductSeries.flatMap(p => p.variants || []).find(v => v.name === value)?.name || ''
)

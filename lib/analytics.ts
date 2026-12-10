import { buyingGuides } from './buying-guides'
import { products } from './products'
import { realProductSeries } from './real-series'

export type AnalyticsEvent = 'generate_lead' | 'whatsapp_click' | 'email_click' | 'catalog_download' | 'sample_request' | 'rfq_start' | 'rfq_error'
export const consentKey = 'fanmei-analytics-consent'
export const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || ''
const productPaths = [...products.map(p => '/products/' + p.slug), ...realProductSeries.map(p => '/products/series/' + p.slug)]
const publicPaths = new Set(['/', '/products', '/catalog', '/contact', '/rfq', '/guides', '/guides/pvc-leather-thickness-guide', '/about', '/factory', '/privacy', '/sample-based-customization', ...productPaths, ...buyingGuides.map(guide => '/guides/' + guide.slug)])
export const analyticsPath = (path: string) => publicPaths.has(path) ? path : '/'
export const analyticsProduct = (value: string) => (
  [...products, ...realProductSeries].find(p => [p.slug, p.name].includes(value))?.slug ||
  realProductSeries.flatMap(p => p.variants || []).find(v => v.name === value)?.name || ''
)
export function track(event: AnalyticsEvent, product = '', kind = '') {
  if (!/^G-[A-Z0-9]+$/.test(measurementId) || location.hostname !== 'www.fanmeitextile.com') return
  try { if (localStorage.getItem(consentKey) !== 'yes') return } catch { return }
  const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag
  const path = analyticsPath(location.pathname)
  gtag?.('event', event, {
    page_location: 'https://www.fanmeitextile.com' + path, page_referrer: '',
    ...(analyticsProduct(product) ? { item_id: analyticsProduct(product) } : {}),
    ...(['quote', 'swatches', 'sample', 'catalog'].includes(kind) ? { inquiry_type: kind } : {}),
  })
}

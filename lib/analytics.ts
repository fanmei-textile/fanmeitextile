export type AnalyticsEvent = 'generate_lead' | 'whatsapp_click' | 'email_click' | 'catalog_download' | 'sample_request' | 'rfq_start' | 'rfq_error'
export const consentKey = 'fanmei-measurement-v2'
export const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || ''
export const adsId = 'AW-18639253735'
export const hasAnalytics = /^G-[A-Z0-9]+$/.test(measurementId)
export function track(event: AnalyticsEvent, product = '', kind = '', path = '/') {
  if (location.hostname !== 'www.fanmeitextile.com') return
  try { if (localStorage.getItem(consentKey) !== 'yes') return } catch { return }
  const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag
  if (event === 'generate_lead' || event === 'whatsapp_click') {
    const label = event === 'generate_lead' ? '9R-wCMOG3NIdEOfh8bdF' : 'DaugCMaG3NIdEOfh8bdF'
    gtag?.('event', 'conversion', {
      send_to: adsId + '/' + label,
      page_location: 'https://www.fanmeitextile.com/', page_referrer: '',
      value: 0, currency: 'USD',
    })
  }
  if (!hasAnalytics) return
  gtag?.('event', event, {
    send_to: measurementId,
    page_location: 'https://www.fanmeitextile.com' + path, page_referrer: '',
    ...(product ? { item_id: product } : {}),
    ...(['quote', 'swatches', 'sample', 'catalog'].includes(kind) ? { inquiry_type: kind } : {}),
  })
}

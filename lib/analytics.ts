export type AnalyticsEvent = 'generate_lead' | 'whatsapp_click' | 'email_click' | 'catalog_download' | 'sample_request' | 'rfq_start' | 'rfq_error'
export const consentKey = 'fanmei-analytics-consent'
export const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || ''
export function track(event: AnalyticsEvent, product = '', kind = '', path = '/') {
  if (!/^G-[A-Z0-9]+$/.test(measurementId) || location.hostname !== 'www.fanmeitextile.com') return
  try { if (localStorage.getItem(consentKey) !== 'yes') return } catch { return }
  const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag
  gtag?.('event', event, {
    page_location: 'https://www.fanmeitextile.com' + path, page_referrer: '',
    ...(product ? { item_id: product } : {}),
    ...(['quote', 'swatches', 'sample', 'catalog'].includes(kind) ? { inquiry_type: kind } : {}),
  })
}

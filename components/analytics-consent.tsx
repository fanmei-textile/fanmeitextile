'use client'
import Link from 'next/link'
import { useSyncExternalStore, useEffect } from 'react'
import { adsId, hasAnalytics, consentKey, measurementId, track } from '@/lib/analytics'

function readConsent() {
  if (location.hostname !== 'www.fanmeitextile.com') return 'unavailable'
  try { return localStorage.getItem(consentKey) || '' } catch { return 'unavailable' }
}
function subscribe(callback: () => void) {
  window.addEventListener('fanmei-consent', callback)
  window.addEventListener('storage', callback)
  return () => { window.removeEventListener('fanmei-consent', callback); window.removeEventListener('storage', callback) }
}
export function AnalyticsConsent({ paths }: { paths: string[] }) {
  const consent = useSyncExternalStore(subscribe, readConsent, () => 'unavailable')
  useEffect(() => {
    if (consent !== 'yes') return
    const currentPath = () => paths.includes(location.pathname) ? location.pathname : '/'
    const ga = window as Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
    if (!ga.gtag) {
      ga.dataLayer = []
      // Google's tag queue expects the standard gtag arguments object.
      ga.gtag = function () {
        // eslint-disable-next-line prefer-rest-params -- preserve the provider's queue shape
        ga.dataLayer?.push(arguments)
      }
      ga.gtag('consent', 'default', {
        ad_storage: 'granted', analytics_storage: hasAnalytics ? 'granted' : 'denied',
        ad_user_data: 'granted', ad_personalization: 'denied',
      })
      ga.gtag('js', new Date())
      ga.gtag('config', adsId, {
        send_page_view: false, allow_ad_personalization_signals: false,
        allow_enhanced_conversions: false, page_referrer: '',
        page_location: 'https://www.fanmeitextile.com' + currentPath(),
      })
      if (hasAnalytics) ga.gtag('config', measurementId, {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        page_location: 'https://www.fanmeitextile.com' + currentPath(), page_referrer: '',
      })
      const script = document.createElement('script')
      script.async = true
      script.referrerPolicy = 'no-referrer'
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + adsId
      document.head.append(script)
    }
    function handleClick(event: MouseEvent) {
      const anchor = (event.target as Element)?.closest?.('a')
      const href = anchor?.getAttribute('href') || ''
      if (event.isTrusted && !event.defaultPrevented && href.startsWith('https://wa.me/')) track('whatsapp_click', '', '', currentPath())
      if (href.startsWith('mailto:')) track('email_click', '', '', currentPath())
      if (href === '/catalog/fanmei-pvc-sofa-fabric.pdf') track('catalog_download', '', '', currentPath())
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [consent, paths])
  const set = (value: string) => {
    localStorage.setItem(consentKey, value)
    if (consent === 'yes' && value === 'no') {
      for (const item of document.cookie.split(';')) {
        const key = item.split('=')[0].trim()
        if (/^_(?:ga|gcl|gac)(?:_|$)/.test(key)) {
          document.cookie = key + '=; Max-Age=0; Path=/'
          document.cookie = key + '=; Max-Age=0; Path=/; Domain=fanmeitextile.com'
        }
      }
      location.reload()
    } else window.dispatchEvent(new Event('fanmei-consent'))
  }
  if (consent === 'unavailable') return null
  return <div className="container analytics-settings">
    <details open={consent === ''}>
      <summary>Analytics preferences</summary>
      <p>Allow Google Ads and optional analytics cookies to measure ad clicks, WhatsApp link clicks and saved inquiries? No ad personalization. <Link href="/privacy">Privacy notice</Link></p>
      <button type="button" onClick={() => set('yes')}>Allow measurement</button>{' '}
      <button type="button" onClick={() => set('no')}>Decline measurement</button>
    </details>
  </div>
}

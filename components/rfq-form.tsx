'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { products } from '@/lib/products'
import { realProductSeries } from '@/lib/real-series'
import { defaultWhatsAppMessage, site, whatsappUrl } from '@/lib/site'
import { track, type AnalyticsEvent } from '@/lib/analytics'
import { analyticsPath, analyticsProduct } from '@/lib/analytics-config'
import { MAX_FILES, MAX_FILE_BYTES } from '@/lib/inquiry-validation'

type Turnstile = { render(el: HTMLElement, config: Record<string, unknown>): string; remove(id: string): void; reset(id: string): void }
const challenge = () => (window as Window & { turnstile?: Turnstile }).turnstile
const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
const kinds = { quote: 'Factory quote', swatches: 'Physical swatches', sample: 'Sample matching', catalog: 'Electronic catalog' }
export type InquiryKind = keyof typeof kinds

export function RfqForm({ defaultProduct = '', source = '', defaultKind = 'quote' }: {
  defaultProduct?: string; source?: string; defaultKind?: InquiryKind
}) {
  const widget = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string>(null)
  const key = useRef('')
  const started = useRef(false)
  const pending = useRef(false)
  const submittedKey = useRef('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [token, setToken] = useState('')
  const [kind, setKind] = useState(defaultKind)
  const report = (event: AnalyticsEvent, product = defaultProduct) => track(event, analyticsProduct(product), kind, analyticsPath(location.pathname))

  useEffect(() => {
    if (!siteKey) return
    const unavailable = () => {
      setToken('')
      setError('Security check unavailable. Please reload the page or use WhatsApp or email below.')
    }
    const render = () => {
      if (!widget.current || widgetId.current !== null || !challenge()) return
      widgetId.current = challenge()!.render(widget.current, {
        sitekey: siteKey, action: 'inquiry', size: 'flexible', callback: (value: string) => { setToken(value); setError('') }, 'response-field': false,
        'expired-callback': () => setToken(''), 'error-callback': unavailable,
      })
    }
    let script = document.querySelector<HTMLScriptElement>('script[data-fanmei-turnstile]')
    if (!script) {
      script = document.createElement('script')
      script.dataset.fanmeiTurnstile = 'true'
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
    }
    script.addEventListener('load', render)
    script.addEventListener('error', unavailable)
    if (!script.isConnected) document.head.append(script)
    render()
    return () => {
      script.removeEventListener('load', render)
      script.removeEventListener('error', unavailable)
      if (widgetId.current !== null) challenge()?.remove(widgetId.current)
      widgetId.current = null
    }
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current || status) return
    setError('')
    if (!siteKey || !token) {
      setError(siteKey ? 'Complete the security check before submitting.' : 'The online form is temporarily unavailable. Please use WhatsApp or email.')
      report('rfq_error')
      return
    }
    const data = new FormData(event.currentTarget)
    const photos = data.getAll('photos').filter((item): item is File => item instanceof File && item.size > 0)
    if (photos.length > MAX_FILES || photos.some(file => file.size > MAX_FILE_BYTES)) {
      setError('Choose up to three photos, each no larger than 900 KB.')
      report('rfq_error')
      return
    }
    const currentPath = analyticsPath(location.pathname)
    data.set('source', source || currentPath)
    try { data.set('entry', sessionStorage.getItem('fanmei-entry') || currentPath) } catch { data.set('entry', currentPath) }
    for (const utm of ['utm_source', 'utm_medium']) {
      const current = new URLSearchParams(location.search).get(utm)
      try { data.set(utm, current || sessionStorage.getItem('fanmei-' + utm) || '') } catch { data.set(utm, current || '') }
    }
    data.set('cf-turnstile-response', token)
    const details = Array.from(data.entries()).filter(([field]) => field !== 'cf-turnstile-response').map(([field, value]) => [field, value instanceof File ? [value.name, value.size, value.lastModified, value.type] : value])
    const signature = JSON.stringify(details)
    if (!key.current || submittedKey.current !== signature) key.current = crypto.randomUUID()
    submittedKey.current = signature
    pending.current = true
    setBusy(true)
    try {
      const response = await fetch('/api/inquiries', { method: 'POST', headers: { 'Idempotency-Key': key.current }, body: data, signal: AbortSignal.timeout(65000) })
      const result = await response.json()
      if (!response.ok || result.saved !== true || typeof result.id !== 'string') throw new Error(result.message || 'We could not confirm your inquiry. Please try again.')
      setStatus(result.id)
      const product = String(data.get('product') || '')
      if (!result.duplicate) {
        report('generate_lead', product)
        if (kind === 'sample' || kind === 'swatches') report('sample_request', product)
      }
    } catch (failure) {
      setError(failure instanceof Error && failure.name === 'Error' ? failure.message : 'We could not confirm your inquiry. Retry with the same details or contact us directly.')
      report('rfq_error', String(data.get('product') || ''))
    } finally {
      setBusy(false)
      pending.current = false
      setToken('')
      if (widgetId.current !== null && widget.current?.isConnected) challenge()?.reset(widgetId.current)
    }
  }

  return <>
    {status ? <div className="rfq-form" role="status"><h2>Inquiry received</h2><p>Your reference is <strong>{status}</strong>. Keep this number for follow-up.</p></div> :
    <form className="rfq-form" method="post" action="/api/inquiries" encType="multipart/form-data" onSubmit={submit}
      onFocus={() => { if (!started.current) { started.current = true; report('rfq_start') } }}>
      <div className="form-intro"><h2>Tell us what you need</h2><p>For quotes, swatches and sample matching.</p></div>
      <fieldset disabled={busy} className="inquiry-fields">
        <div className="form-grid">
          <label>Name <input name="name" autoComplete="name" maxLength={120} required /></label>
          <label>Email or WhatsApp <input name="contact" autoComplete="off" maxLength={254} required placeholder="Email or international phone number" /></label>
          <label>Request type <select name="kind" value={kind} onChange={e => setKind(e.target.value as InquiryKind)}>{Object.entries(kinds).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label>Product (optional) <select name="product" defaultValue={defaultProduct}>
            <option value="">Help me choose</option>
            <option value="5# Woven Sofa Fabric">5# Woven Sofa Fabric</option>
            {[...products, ...realProductSeries].map(p => <option key={p.slug} value={p.name}>{p.name}</option>)}
            {realProductSeries.flatMap(p => p.variants || []).map(v => <option key={v.name} value={v.name}>{v.name}</option>)}
          </select></label>
          <label className="form-full">Product requirements <textarea name="requirements" rows={4} minLength={10} maxLength={6000} required placeholder="What are you making? Include a color code or order quantity if known." /></label>
          <label className="form-full">Reference photos (optional)
            <input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple />
            <small>Up to 3 JPEG, PNG or WebP photos, each up to 900 KB. Please avoid photos with personal or confidential details.</small>
          </label>
        </div>
        <details className="inquiry-options"><summary>Add purchase details (optional)</summary><div className="form-grid">
          {Object.entries({ company: 'Company', country: 'Country', thickness: 'Thickness', weight: 'Weight (gsm)', color: 'Color', backing: 'Backing', quantity: 'Quantity' }).map(([key, label]) =>
            <label key={key}>{label}<input name={key} maxLength={100} autoComplete={key === 'company' ? 'organization' : key === 'country' ? 'country-name' : undefined} /></label>)}
        </div></details>
        <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" hidden />
        <label className="inquiry-privacy"><input name="privacy" type="checkbox" value="accepted" required /> I have read the <Link href="/privacy">privacy notice</Link> and agree to be contacted about this request.</label>
        <div ref={widget} />
        {kind === 'swatches' && <p>Ask whether your swatches qualify at no charge. We confirm availability and shipping costs before dispatch.</p>}
        {kind === 'sample' && <p>We will confirm where to send a physical sample after reviewing your request.</p>}
        <button className="button button-dark" type="submit">{busy ? 'Saving inquiry…' : 'Send inquiry'}</button>
      </fieldset>
      {error && <p role="alert" className="inquiry-error">{error}</p>}
      <div className="form-actions">
        <a href={whatsappUrl(defaultWhatsAppMessage)} rel="noreferrer" target="_blank">Chat on WhatsApp</a>
        <a href={'mailto:' + site.email}>Email us</a>
      </div>
    </form>}
  </>
}

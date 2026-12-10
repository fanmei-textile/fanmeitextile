'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import { defaultWhatsAppMessage, site, whatsappUrl } from '@/lib/site'
import type { InquiryKind } from './rfq-form'

const Form = dynamic(() => import('./rfq-form').then(module => module.RfqForm), {
  ssr: false,
  loading: () => <p className="rfq-form" role="status">Loading the inquiry form…</p>,
})

export function LazyInquiryForm({ source, product, kind }: {
  source: string; product: string; kind: InquiryKind
}) {
  const [open, setOpen] = useState(false)
  if (open) return <Form source={source} defaultProduct={product} defaultKind={kind} />
  return <div className="rfq-form compact">
    <div className="form-intro"><h2>Tell us what you need</h2><p>For quotes, swatches and sample matching.</p></div>
    <button className="button button-dark" type="button" onClick={() => setOpen(true)}>Open inquiry form</button>
    <div className="form-actions">
      <a href={whatsappUrl(defaultWhatsAppMessage)} rel="noreferrer" target="_blank">Chat on WhatsApp</a>
      <a href={`mailto:${site.email}`}>Email us</a>
    </div>
  </div>
}

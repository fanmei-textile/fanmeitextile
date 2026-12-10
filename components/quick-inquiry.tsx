import Link from 'next/link'
import { catalogPdf } from '@/lib/catalog-data'
import { defaultWhatsAppMessage, whatsappUrl } from '@/lib/site'
import { LazyInquiryForm } from './lazy-inquiry-form'
import type { InquiryKind } from './rfq-form'

export function inquiryLink(source: string, product = '', kind: InquiryKind = 'quote') {
  const params = new URLSearchParams({ source, kind })
  if (product) params.set('product', product)
  return '/rfq?' + params.toString()
}

export function QuickInquiry({ source, product = '', kind = 'quote' }: { source: string; product?: string; kind?: InquiryKind }) {
  return <section className="section container quick-inquiry">
    <div className="section-heading">
      <h2>Request a quote or a material sample</h2>
      <p>Tell us your application and the specification or color you want to match.</p>
      <div className="quick-inquiry-links">
        <Link href={inquiryLink(source, product)}>Request Factory Quote</Link>
        <Link href={inquiryLink(source, product, 'swatches')}>Request Free Swatches</Link>
        <Link href={inquiryLink(source, product, 'sample')}>Send Your Sample</Link>
        <a href={catalogPdf} download>Download Product Catalog</a>
        <a href={whatsappUrl(defaultWhatsAppMessage)} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
      </div>
      <p>Swatch eligibility and freight are confirmed before dispatch.</p>
    </div>
    <LazyInquiryForm product={product} source={source} kind={kind} href={inquiryLink(source, product, kind)} />
  </section>
}

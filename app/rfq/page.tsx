import { pageMetadata } from '@/lib/metadata'
import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { analyticsPath } from '@/lib/analytics-config'
import { RfqForm, type InquiryKind } from '@/components/rfq-form'

export const metadata: Metadata = pageMetadata({
  title: 'Request a Leather or Fabric Quote',
  description:
    'Submit an RFQ for PVC sofa leather or woven upholstery fabric. Include thickness, quantity, application, color, texture and backing requirements.',
  alternates: { canonical: '/rfq' },
})

type RfqPageProps = { searchParams: Promise<{ product?: string; source?: string; kind?: InquiryKind }> }

export default async function RfqPage({ searchParams }: RfqPageProps) {
  const { product = '', source = '/rfq', kind = 'quote' } = await searchParams
  return (
    <main id="main-content">
      <section className="contact-hero rfq-hero">
        <div className="container">
          <p className="eyebrow light">Request for quotation</p>
          <h1>Request a Factory Quote for Leather or Fabric</h1>
          <p>Submit your requirements for a quote, swatches or sample matching.</p>
        </div>
      </section>
      <div className="container"><Breadcrumbs items={[{ label: 'Request a Quote' }]} /></div>
      <section className="section container rfq-page-layout">
        <aside className="rfq-guide">
          <p className="eyebrow">Before you send</p>
          <h2>Details that speed up matching</h2>
          <ol>
            <li><span>01</span><div><strong>Application</strong><p>Sofa, chair, hotel furniture, wall panel or other use.</p></div></li>
            <li><span>02</span><div><strong>Construction</strong><p>Thickness, backing, texture and any performance requirement.</p></div></li>
            <li><span>03</span><div><strong>Order plan</strong><p>Quantity per color, total quantity and expected timing.</p></div></li>
            <li><span>04</span><div><strong>Reference</strong><p>Mention whether you can provide a color or material sample.</p></div></li>
          </ol>
        </aside>
        <RfqForm defaultProduct={typeof product === 'string' ? product : ''} source={analyticsPath(source)} defaultKind={['quote','swatches','sample','catalog'].includes(kind) ? kind : 'quote'} />
      </section>
    </main>
  )
}

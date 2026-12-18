import { pageMetadata } from '@/lib/metadata'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CatalogBrowser } from '@/components/catalog-browser'
import { QuickInquiry, inquiryLink } from '@/components/quick-inquiry'
import { catalogPdf } from '@/lib/catalog-data'

export const metadata: Metadata = pageMetadata({
  title: 'PVC Sofa Leather Catalog, Color Cards & Specifications',
  description: 'Compare Fanmei PVC sofa leather color cards by model, thickness, weight and backing. Download the PDF or request a swatch and bulk quote.',
  alternates: { canonical: '/catalog' },
})

export default function CatalogPage() {
  return <main id="main-content">
    <section className="contact-hero"><div className="container">
      <p className="eyebrow light">Material selection</p><h1>PVC Sofa Leather Product Catalog</h1>
      <p>Browse actual color cards and published constructions for furniture sourcing. Confirm the physical swatch and final specification before placing an order.</p>
      <div className="hero-actions">
        <a className="button button-gold" href={catalogPdf} download>Download Product Catalog (PDF, 8.1 MB)</a>
        <Link className="button button-ghost" href={inquiryLink('/catalog', '', 'catalog')}>Request an electronic catalog</Link>
      </div>
    </div></section>
    <section className="section container">
      <h2>Compare catalog series</h2>
      <p>Use the PDF page numbers to cross-check each construction. Confirm any unlisted backing or tolerance before ordering. Screen colors can differ from physical swatches.</p>
      <CatalogBrowser />
    </section>
    <QuickInquiry source="/catalog" />
  </main>
}

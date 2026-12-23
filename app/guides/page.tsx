import { pageMetadata } from '@/lib/metadata'
import Link from 'next/link'
import type { Metadata } from 'next'
import { buyingGuides } from '@/lib/buying-guides'

export const metadata: Metadata = pageMetadata({ title: 'PVC Upholstery Leather Buying Guides', description: 'Practical sourcing guides for furniture makers, wholesalers and importers.', alternates: { canonical: '/guides' } })
export default function GuidesPage() {
  return <main id="main-content" className="section container">
    <div className="section-heading"><h1>PVC Upholstery Leather Buying Guides</h1><p>Compare construction options and prepare your purchase specification before approving a sample.</p></div>
    <div className="catalog-grid">
      <article className="product-card product-card-copy"><h2><Link href="/guides/pvc-leather-thickness-guide">PVC Leather Thickness and Weight Guide</Link></h2><p>Compare thickness, weight and backing together for your furniture application.</p></article>
      {buyingGuides.map(guide => <article className="product-card product-card-copy" key={guide.slug}><h2><Link href={'/guides/' + guide.slug}>{guide.title}</Link></h2><p>{guide.description}</p></article>)}
    </div>
  </main>
}

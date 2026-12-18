import { pageMetadata } from '@/lib/metadata'
import { QuickInquiry, inquiryLink } from '@/components/quick-inquiry'
import { catalog, catalogPdf } from '@/lib/catalog-data'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { getRealProductSeries, realProductSeries } from '@/lib/real-series'
import { site, whatsappUrl } from '@/lib/site'

function hasPublishedSpecifications(series: (typeof realProductSeries)[number]) {
  return series.specifications.length > 0 || Boolean(series.variants?.some((variant) => variant.specifications.length > 0))
}

type SeriesPageProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() { return realProductSeries.map(({ slug }) => ({ slug })) }

export async function generateMetadata({ params }: SeriesPageProps): Promise<Metadata> {
  const series = getRealProductSeries((await params).slug)
  if (!series) return {}
  return pageMetadata({
    title: `${series.name} Color Card${hasPublishedSpecifications(series) ? ' & Specifications' : ''}`,
    description: `${series.summary} ${hasPublishedSpecifications(series) ? 'Compare the published specifications and request a swatch.' : 'View the color card and ask for a swatch and construction details.'}`,
    alternates: { canonical: `/products/series/${series.slug}` },
  }, series.image)
}

export default async function RealSeriesPage({ params }: SeriesPageProps) {
  const series = getRealProductSeries((await params).slug)
  if (!series) notFound()
  const source = `/products/series/${series.slug}`
  const record = catalog.find(item => item.slug === series.slug)
  const message = `Hello Fanmei Textile, I am interested in ${series.name}. Please share samples and an FOB quotation for my application.`
  const catalogSchema = record ? {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: series.name + ' catalog constructions',
    itemListElement: record.variants.map((variant, index) => ({
      '@type': 'ListItem', position: index + 1,
      item: {
        '@type': 'Product', name: variant.code + ' PVC sofa upholstery leather', sku: variant.code,
        image: site.url + series.image,
        brand: { '@type': 'Brand', name: site.name },
        additionalProperty: (series.variants?.find(item => item.name === variant.code)?.specifications || [])
          .filter(property => property.value !== 'Confirm with sample')
          .map(property => ({ '@type': 'PropertyValue', name: property.label, value: property.value })),
      },
    })),
  } : null
  const breadcrumbSchema = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: site.url }, { '@type': 'ListItem', position: 2, name: 'Products', item: `${site.url}/products` },
    { '@type': 'ListItem', position: 3, name: series.name, item: `${site.url}/products/series/${series.slug}` },
  ] }

  return <main id="main-content">
    <div className="container"><Breadcrumbs items={[{ label: 'Products', href: '/products' }, { label: series.name }]} /></div>
    <section className="section product-detail-hero container">
      <a href={series.image} className="product-detail-media real-card-media" aria-label={`Enlarge ${series.name} color card`}><Image src={series.image} alt={series.imageAlt} width={series.imageWidth} height={series.imageHeight} priority sizes="(max-width: 900px) 100vw, 52vw" /></a>
      <div className="product-detail-copy"><p className="eyebrow">Real Fanmei product series</p><h1>{series.name}</h1><p className="lead">{series.summary}</p><p>{series.surface}</p>
        <div className="hero-actions dark-actions"><Link className="button button-dark" href={inquiryLink(source, series.name)}>Get Factory FOB Quote</Link><a className="button button-outline" href={whatsappUrl(message)} target="_blank" rel="noreferrer">Ask on WhatsApp</a></div>
      </div>
    </section>

    <section className="section section-tint"><div className="container detail-grid">
      <article><p className="eyebrow">Material construction</p><h2>{hasPublishedSpecifications(series) ? 'Published series specifications' : 'Specifications to confirm'}</h2>
        {series.specifications.length ? <dl className="detail-list">{series.specifications.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl> : null}
        {series.variants?.map((variant) => <div className="series-variant" key={variant.name}><h3><Link href={inquiryLink(source, variant.name)}>{variant.name}</Link></h3><dl className="detail-list">{variant.specifications.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl></div>)}
        {!series.specifications.length && !series.variants?.length ? <div className="response-note"><strong>Custom specification available</strong><p>Contact us for exact thickness / GSM / backing.</p></div> : null}
        {record && <p><a href={catalogPdf + '#page=' + record.page}>View the original catalog, page {record.page}</a></p>}
        {series.specificationNote ? <p className="series-note">{series.specificationNote}</p> : null}
      </article>
      <article><p className="eyebrow">Buyer use</p><h2>Confirm against your application</h2><ul className="check-list dark-checks"><li>Sofa and recliner upholstery</li><li>Chair and furniture upholstery</li><li>Furniture material distribution</li><li>Sample-based specification matching</li></ul><p>Application suitability, optional functions and final construction are confirmed through samples and the buyer’s stated requirement.</p><Link className="text-link" href="/sample-based-customization">See sample-based development <span>→</span></Link><p><Link className="text-link" href="/products/pvc-sofa-leather">Compare PVC sofa leather applications</Link></p></article>
    </div></section>

    {series.colorCodes.length ? <section className="section container"><div className="section-heading centered"><p className="eyebrow">Confirmed references</p><h2>{series.colorCodes.length} color references</h2><p>Use the series code when requesting a physical swatch. Screen color can differ from the actual material.</p>{series.referencePhoto && <a className="text-link" href={series.referencePhoto}>View additional reference photo →</a>}</div><ul className="color-code-grid" aria-label={`${series.name} color references`}>{series.colorCodes.map((code) => <li key={code}>{code}</li>)}</ul></section> : null}

    <section className="quote-band"><div className="container quote-band-inner"><div><p className="eyebrow light">Request this real series</p><h2>Confirm a color, sample and FOB quotation</h2><p>Include the series name, application, color reference, specification and estimated quantity.</p></div><div className="quote-band-actions"><Link className="button button-gold" href={inquiryLink(source, series.name, 'swatches')}>Request Swatches</Link><Link className="button button-ghost" href={inquiryLink(source, series.name)}>Get FOB Quote</Link></div></div></section>
    <QuickInquiry source={source} product={series.name} />
    {catalogSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogSchema) }} />}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
  </main>
}

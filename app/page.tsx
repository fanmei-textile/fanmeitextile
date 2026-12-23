import { QuickInquiry } from '@/components/quick-inquiry'
import Image from 'next/image'
import Link from 'next/link'
import { ProductCard } from '@/components/product-card'
import { RealSeriesCard } from '@/components/real-series-card'
import { products } from '@/lib/products'
import { realProductSeries } from '@/lib/real-series'

const facts = [
  ['≈2,000,000 m', 'Monthly production capacity'],
  ['140–142 cm', 'Standard width range'],
  ['Up to 2.0 mm', 'Selected catalog constructions'],
  ['7–10 days', 'Typical FCL production after confirmation'],
]

const customOptions = [
  ['Thickness', 'Select by catalog model or confirm a custom construction'],
  ['Color', 'Sample matching and production color development'],
  ['Surface', 'Texture selection and custom embossing support'],
  ['Backing', 'Knitted, woven or non-woven options for the finished application'],
  ['Performance', 'FR, stain-resistant, easy-clean, anti-mildew and solvent-free options developed by requirement'],
  ['Development', 'OEM and physical sample matching for repeat programs'],
]

export default function HomePage() {
  return (
    <main id="main-content">
      <section className="home-hero">
        <div className="material-photo">
          <Image src="/images/pvc-leather-closeup-premium-texture-01.webp"
            alt="Close view of the grain on folded ivory, brown and tan PVC leather"
            fill priority loading="eager" sizes="(max-width: 760px) 100vw, 50vw" />
        </div>
        <div className="home-hero-content">
          <p className="eyebrow">Factory direct · Haining, China</p>
          <h1>PVC leather for <em>upholstery</em></h1>
          <p className="hero-lead">We supply PVC leather and heavyweight woven sofa fabrics to furniture makers and wholesalers. Compare colors or request a sample.</p>
          <div className="material-links">
            <Link className="button button-dark" href="/catalog">Explore catalog</Link>
            <Link className="text-link" href="/rfq">Request a quote <span>→</span></Link>
          </div>
        </div>
      </section>

      <section className="fact-bar" aria-label="Factory facts">
        <div className="container fact-grid">
          {facts.map(([value, label]) => (
            <div key={label}><strong>{value}</strong><span>{label}</span></div>
          ))}
        </div>
      </section>

      <section className="section container intro-grid sofa-story">
        <div className="section-copy">
          <p className="eyebrow">Upholstery in context</p>
          <h2>Smooth surfaces, woven textures</h2>
          <p className="lead">
            On a modular sofa, smooth brown seating brings out the texture of the woven end pieces.
          </p>
          <p>
            For a similar pairing, send Fanmei a fabric swatch. We can help you select a PVC leather grain, color and finish to complement it.
          </p>
          <div className="inline-actions">
            <Link className="text-link" href="/about">About the manufacturer <span>→</span></Link>
            <Link className="text-link" href="/products#woven-fabrics">Explore woven fabrics <span>→</span></Link>
          </div>
        </div>
        <div className="intro-media">
          <Image
            src="/images/modular-sofa-textures.jpg"
            alt="Modular sofa with smooth brown seats, textured end pieces and sample books"
            width={1707}
            height={1280}
            sizes="(max-width: 800px) 100vw, 50vw"
          />
        </div>
      </section>

      <section className="section section-tint">
        <div className="container">
          <div className="section-heading split-heading">
            <div><p className="eyebrow">Factory product range</p><h2>Selected color cards</h2></div>
            <p>Select a series to compare specifications and request a swatch. Check the color and grain in your own light before placing a bulk order.</p>
          </div>
          <div className="product-grid">{realProductSeries.slice(0, 3).map((series) => <RealSeriesCard series={series} key={series.slug} />)}</div>
          <div className="section-cta"><Link className="button button-dark" href="/products">View all series</Link></div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading split-heading">
            <div>
              <p className="eyebrow">Product series</p>
              <h2>Organized around your application</h2>
            </div>
            <p>Compare core use cases first, then confirm the exact construction through samples and specifications.</p>
          </div>
          <div className="product-grid">
            {products.slice(0, 6).map((product) => <ProductCard product={product} key={product.slug} />)}
          </div>
          <div className="section-cta"><Link className="button button-dark" href="/products">Compare all product series</Link></div>
        </div>
      </section>

      <section className="section container customization-section">
        <div className="section-heading centered">
          <p className="eyebrow">Customization capability</p>
          <h2>Build the material around the finished product</h2>
          <p>Share the target use, sample and order plan. The specification is confirmed before quotation and bulk production.</p>
        </div>
        <div className="capability-grid">
          {customOptions.map(([title, text], index) => (
            <article key={title}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="factory-band">
        <div className="container factory-band-grid">
          <div className="factory-band-copy">
            <p className="eyebrow light">Production visibility</p>
            <h2>Real production and material images</h2>
            <p>
              Review coating equipment, roll production, color cards and sample collections before moving to specification matching.
            </p>
            <ul className="check-list">
              <li>Production capability for container orders</li>
              <li>Color cards and physical samples</li>
              <li>Custom construction for repeat purchasing</li>
            </ul>
            <Link className="button button-light" href="/factory">View factory & process</Link>
          </div>
          <div className="factory-collage">
            <Image src="/images/factory-production-line-01.webp" alt="Fanmei PVC leather production line" width={900} height={620} sizes="(max-width: 900px) 100vw, 42vw" />
            <Image src="/images/factory-roll-production-05.webp" alt="PVC leather roll production at Fanmei" width={520} height={420} sizes="(max-width: 900px) 48vw, 22vw" />
            <Image src="/images/fanmei-sample-exhibition-hall-01.webp" alt="Fanmei material sample exhibition hall" width={520} height={420} sizes="(max-width: 900px) 48vw, 22vw" />
          </div>
        </div>
      </section>

      <section className="section container intro-grid sample-story">
        <article className="section-copy">
          <p className="eyebrow">Sample matching</p>
          <h2>Start with a swatch</h2>
          <p>Photograph the face, backing and edge of your sample. For a closer match, send a physical piece so we can compare grain, thickness and color.</p>
          <Link className="button button-dark" href="/sample-based-customization">View sample matching process</Link>
        </article>
        <div className="intro-media">
          <Image src="/images/upholstery-sample-display.jpg" alt="Hanging upholstery samples in warm greys and natural tones" width={1280} height={1707} sizes="(max-width: 800px) 100vw, 50vw" />
        </div>
      </section>

      <section className="section container applications-section">
        <div className="section-heading centered">
          <p className="eyebrow">Applications</p>
          <h2>Material supply for everyday and contract furniture</h2>
        </div>
        <div className="application-grid">
          {['Sofas & recliners', 'Office & dining chairs', 'Hotel furniture', 'Commercial seating', 'Interior upholstery', 'Wall panels & soft decoration'].map((item) => (
            <div key={item}><span aria-hidden="true">◆</span>{item}</div>
          ))}
        </div>
      </section>

      <section className="quote-band">
        <div className="container quote-band-inner">
          <div>
            <p className="eyebrow light">Start with your requirement</p>
            <h2>Send a sample or specification for matching</h2>
            <p>Include application, target thickness, color, quantity and expected order timing.</p>
          </div>
          <div className="quote-band-actions">
            <Link className="button button-gold" href="/rfq">Get Factory FOB Quote</Link>
            <Link className="button button-ghost" href="/sample-based-customization">Request Sample Matching</Link>
          </div>
        </div>
      </section>
      <QuickInquiry source="/" />
    </main>
  )
}

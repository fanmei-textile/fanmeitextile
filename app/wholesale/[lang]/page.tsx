import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { markets, languages } from '@/lib/markets'
import { catalog, catalogPdf, formatThickness } from '@/lib/catalog-data'
import { whatsappUrl } from '@/lib/site'

type Props = { params: Promise<{ lang: keyof typeof markets }> }
export const dynamicParams = false
export const generateStaticParams = () => Object.keys(markets).map(lang => ({ lang }))

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  if (!markets[lang]) notFound()
  const [,title,description] = markets[lang]
  const canonical = languages[lang]
  return { title, description, alternates: { canonical, languages: { ...languages, 'x-default': languages.en } },
    openGraph: { title, description, url: canonical, images: ['/images/showroom-color-collection-wide-01.webp'] },
    twitter: { card: 'summary_large_image', title, description, images: ['/images/showroom-color-collection-wide-01.webp'] } }
}

const materials = ['p62','815'].map(slug => {
  const item = catalog.find(row => row.slug === slug)!
  return { image: item.image, code: item.series, spec: formatThickness(item.variants[0]), href: '/products/series/' + slug }
}).concat([{ image: '/images/fanmei-woven-5.jpg', code: '5#', spec: '300 ± 5 g/m²', href: '/products#woven-fabrics' }])

export default async function Wholesale({params}: Props) {
  const {lang} = await params
  const copy = markets[lang]
  if (!copy) notFound()
  return <main id="main-content" className="container section" lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <nav className="hero-actions">{Object.entries(markets).map(([id,[label]]) =>
      <Link className="text-link" key={id} lang={id} href={languages[id]} aria-current={id === lang ? 'page' : undefined}>{label}</Link>)}</nav>
    <header className="section-heading" style={{marginTop:36}}>
      <h1 style={{fontSize:'clamp(2rem,4vw,3.5rem)',lineHeight:1.25}}>{copy[1]}</h1>
      <p>{copy[2]}</p>
    </header>
    <div className="product-grid">{materials.map((m,i) =>
      <Link href={m.href} className="product-card real-series-card" key={m.code}>
        <div className="product-image"><Image src={m.image} alt={copy[4+i]} width={360} height={400} unoptimized /></div>
        <div style={{padding:20}}><bdi dir="ltr">{m.code} · {m.spec}</bdi><h2 style={{fontSize:'1.2rem'}}>{copy[4+i]}</h2></div>
      </Link>)}</div>
    <div className="section-copy" style={{marginTop:32}}><p>{copy[3]}</p>
      <div className="hero-actions"><a className="button button-dark" href={whatsappUrl(copy[9])}>{copy[8]} · WhatsApp</a>
      <a className="text-link" href={catalogPdf}>{copy[7]}</a></div>
    </div>
  </main>
}
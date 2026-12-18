import { pageMetadata } from '@/lib/metadata'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { buyingGuides } from '@/lib/buying-guides'
import { inquiryLink } from '@/components/quick-inquiry'

type PageProps = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export function generateStaticParams() { return buyingGuides.map(({ slug }) => ({ slug })) }
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const item = buyingGuides.find(guide => guide.slug === slug)
  return item ? pageMetadata({ title: item.title, description: item.description, alternates: { canonical: '/guides/' + slug } }) : {}
}
export default async function Guide({ params }: PageProps) {
  const { slug } = await params
  const guide = buyingGuides.find(item => item.slug === slug)
  if (!guide) notFound()
  return <main id="main-content" className="section container buyer-guide">
    <nav aria-label="Breadcrumb"><Link href="/guides">← Buying guides</Link></nav>
    <h1>{guide.title}</h1><p className="lead">{guide.description}</p>
    {guide.sections.map(([heading, paragraph]) => <section key={heading}><h2>{heading}</h2><p>{paragraph}</p></section>)}
    <p><Link href="/catalog">Compare catalog constructions</Link> · <Link href="/guides/pvc-leather-thickness-guide">Read the thickness and weight guide</Link></p>
    <Link className="button button-dark" href={inquiryLink('/guides/' + slug)}>Request a factory quote</Link>
  </main>
}

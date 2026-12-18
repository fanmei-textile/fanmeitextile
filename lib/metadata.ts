import type { Metadata } from 'next'
import { site } from './site'

type PageInfo = { title: string; description: string; alternates: { canonical: string } }

export function pageMetadata(info: PageInfo, image = '/images/pvc-leather-color-rolls-01.webp'): Metadata {
  const title = info.title + ' | ' + site.name
  const description = info.description
  return {
    ...info,
    openGraph: {
      title, description, url: info.alternates.canonical,
      siteName: site.name, type: 'website', locale: 'en_US', images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

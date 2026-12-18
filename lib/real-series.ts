import { catalog, catalogNotes, formatThickness } from './catalog-data'

export type SeriesSpecification = { label: string; value: string }
export type SeriesVariant = { name: string; specifications: SeriesSpecification[] }

export type RealProductSeries = {
  slug: string
  name: string
  referencePhoto?: string
  image: string
  imageWidth: number
  imageHeight: number
  imageAlt: string
  summary: string
  surface: string
  colorCodes: string[]
  specifications: SeriesSpecification[]
  variants?: SeriesVariant[]
  specificationNote?: string
}

const numberedCodes = (prefix: string, start: number, end: number, pad = 0) =>
  Array.from({ length: end - start + 1 }, (_, index) => `${prefix}${String(start + index).padStart(pad, '0')}`)

const existingSeries: RealProductSeries[] = [
  {
    slug: 'p62', name: 'P62 PVC Upholstery Leather Series', image: '/images/catalog/p62.webp', imageWidth: 807, imageHeight: 1477,
    imageAlt: 'P62 PVC upholstery leather real color card with multiple sofa and furniture colors',
    summary: 'A real Fanmei PVC upholstery leather color card supplied for sofa and furniture material selection.',
    surface: 'Textured leather-grain surfaces shown in the supplied color card.', colorCodes: [],
    specifications: [],
  },
  {
    slug: '9001-4001', name: '9001 / 4001 PVC Leather Series', image: '/images/catalog/9001-4001.webp', imageWidth: 962, imageHeight: 1598,
    imageAlt: '9001 PVC upholstery leather color card from the Fanmei July catalog',
    summary: 'The 9001 color card from the Fanmei July catalog, with the related 4001 construction to confirm.',
    surface: 'Fine leather-grain surfaces shown in the supplied color card.', colorCodes: [],
    specifications: [],
    specificationNote: 'The current reference does not reliably separate individual colors between 9001 and 4001, so the color card remains shared.',
  },
  {
    slug: '1015', name: '1015 PVC Leather Series', image: '/images/series/1015-pvc-leather-color-card.jpg', imageWidth: 810, imageHeight: 1440, imageAlt: '1015 PVC upholstery leather real color card numbered 1015-1 to 1015-13',
    summary: 'Fanmei 1015 PVC leather series shown with thirteen confirmed color references.', surface: 'Pebbled leather-grain embossing visible in the supplied color card.',
    colorCodes: numberedCodes('1015-', 1, 13), specifications: [], specificationNote: 'Custom specification available. Contact us for exact thickness / GSM / backing.',
  },
  {
    slug: '2211', name: '2211 PVC Leather Series', image: '/images/series/2211-pvc-leather-color-card.jpg', imageWidth: 810, imageHeight: 1440, imageAlt: '2211 PVC upholstery leather real color card numbered 2211-1 to 2211-21',
    summary: 'Fanmei 2211 PVC leather series shown with twenty-one confirmed color references.', surface: 'Leather-grain surface visible in the supplied color card.',
    colorCodes: numberedCodes('2211-', 1, 21), specifications: [], specificationNote: 'Custom specification available. Contact us for exact thickness / GSM / backing.',
  },
  {
    slug: '815', name: '815 PVC Leather Series', image: '/images/series/815-pvc-leather-color-card.jpg', imageWidth: 1080, imageHeight: 1920, imageAlt: '815 PVC upholstery leather real color card numbered 815-1 to 815-12',
    summary: 'Fanmei 815 PVC leather series shown with twelve confirmed color references.', surface: 'Pebbled leather-grain embossing visible in the supplied color card.',
    colorCodes: numberedCodes('815-', 1, 12), specifications: [], specificationNote: 'Custom specification available. Contact us for exact thickness / GSM / backing.',
  },
  {
    slug: 'y007', name: 'Y007 PVC Leather Series', image: '/images/series/y007-pvc-leather-color-card.jpg', imageWidth: 810, imageHeight: 1440, imageAlt: 'Y007 PVC upholstery leather real color card numbered Y007-01 to Y007-38',
    summary: 'Fanmei Y007 PVC leather series shown with thirty-eight confirmed color references.', surface: 'Leather-grain surface visible in the supplied color card.',
    colorCodes: numberedCodes('Y007-', 1, 38, 2), specifications: [],
  },
  {
    slug: '288', name: '288 PVC Leather Series', image: '/images/series/288-pvc-leather-color-card.jpg', imageWidth: 810, imageHeight: 1440, imageAlt: '288 PVC upholstery leather real color card numbered 288-1 to 288-13',
    summary: 'Fanmei 288 PVC leather series shown with thirteen confirmed color references.', surface: 'Pebbled leather-grain embossing visible in the supplied color card.',
    colorCodes: numberedCodes('288-', 1, 13), specifications: [], specificationNote: 'Custom specification available. Contact us for exact thickness / GSM / backing.',
  },
  {
    slug: 'qy2688', name: 'QY2688 PVC Upholstery Leather Series', image: '/images/series/qy2688-pvc-leather-color-card.jpg', imageWidth: 1280, imageHeight: 1707, imageAlt: 'QY2688 PVC upholstery leather real color card ',
    summary: 'Fanmei QY2688 upholstery leather series with fifteen confirmed color references.', surface: 'Fine pebbled leather-grain embossing visible in the supplied color card.',
    colorCodes: numberedCodes('QY2688-', 1, 15), specifications: [],
  },
  {
    slug: 'sl2788', name: 'SL2788 PVC Upholstery Leather Series', image: '/images/series/sl2788-pvc-leather-color-card.jpg', imageWidth: 1280, imageHeight: 1707, imageAlt: 'SL2788 PVC upholstery leather real color card',
    summary: 'Fanmei SL2788 upholstery leather series with fifteen confirmed color references.', surface: 'Fine leather-grain embossing visible in the supplied color card.',
    colorCodes: numberedCodes('SL2788-', 1, 15), specifications: [], specificationNote: 'Ask our team to confirm the exact variant when requesting a sample or quote.',
  },
  {
    slug: 'ly2888', name: 'LY2888 PVC Upholstery Leather Series', image: '/images/series/ly2888-pvc-leather-color-card.jpg', imageWidth: 1280, imageHeight: 1707, imageAlt: 'LY2888 PVC upholstery leather real color card ',
    summary: 'Fanmei LY2888 upholstery leather series with fifteen confirmed color references.', surface: 'Fine leather-grain embossing visible in the supplied color card.',
    colorCodes: numberedCodes('LY2888-', 1, 15), specifications: [],
  },
]

function sourcingSummary(item: (typeof catalog)[number]) {
  const options = item.variants.map(v => v.code + ' (' + formatThickness(v) + ')').join(', ')
  if (item.slug === '9001-4001') return '9001 fine-grain PVC sofa leather has fleece backing. Confirm 4001 specifications separately before ordering.'
  if (item.slug === 'y006') return 'Compare Y006 PVC sofa leather thickness options. ' + options + '. Check the swatch for grain and color.'
  const detail = item.backing ? item.backing + ' backing' : item.grain.toLowerCase()
  return 'PVC sofa leather with ' + detail + '. ' + options + '.'
}

export const realProductSeries: RealProductSeries[] = [
  ...existingSeries.map(series => {
    const record = catalog.find(item => item.slug === series.slug)
    if (!record) return { ...series, specificationNote: 'Confirm thickness, weight, width and backing for this construction.' }
    return {
      ...series,
      referencePhoto: series.image !== record.image ? series.image : undefined,
      image: record.image,
      imageWidth: record.imageWidth,
      imageHeight: record.imageHeight,
      imageAlt: record.series + ' color card from the Fanmei PVC sofa fabric catalog',
      summary: sourcingSummary(record),
      variants: record.variants.map(variant => ({ name: variant.code, specifications: [
        { label: 'Thickness', value: formatThickness(variant) },
        { label: 'Weight', value: [variant.gsm + ' gsm', variant.tolerance].filter(Boolean).join(' ') },
        { label: 'Width', value: record.width },
        { label: 'Backing', value: record.backing || 'Confirm with sample' },
      ] })),
      specificationNote: catalogNotes[series.slug] || 'Confirm the final construction and any custom requirements with a physical sample.',
    }
  }),
  ...catalog.filter(item => !existingSeries.some(series => series.slug === item.slug)).map(item => ({
    slug: item.slug,
    name: item.series + ' PVC Sofa Leather Series',
    image: item.image,
    imageWidth: item.imageWidth,
    imageHeight: item.imageHeight,
    imageAlt: item.series + ' original Fanmei sofa upholstery color card',
    summary: sourcingSummary(item),
    surface: item.grain + '.',
    colorCodes: [],
    specifications: [],
    variants: item.variants.map(variant => ({ name: variant.code, specifications: [
      { label: 'Thickness', value: formatThickness(variant) },
      { label: 'Weight', value: [variant.gsm + ' gsm', variant.tolerance].filter(Boolean).join(' ') },
      { label: 'Width', value: item.width },
      { label: 'Backing', value: item.backing || 'Confirm with sample' },
    ] })),
    specificationNote: catalogNotes[item.slug] || 'Confirm the final construction and any custom requirements with a physical sample.',
  })),
]

export const getRealProductSeries = (slug: string) => realProductSeries.find((series) => series.slug === slug)

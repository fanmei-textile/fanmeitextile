export type CatalogVariant = { code: string; min: number; max: number; gsm: number; tolerance: string }
export type CatalogSeries = { slug: string; series: string; page: number; backing: string; grain: string; application: string; width: string; image: string; imageWidth: number; imageHeight: number; variants: CatalogVariant[] }

export const catalog: CatalogSeries[] = [
  {
    "slug": "p62",
    "series": "P62",
    "page": 2,
    "backing": "fleece",
    "grain": "Textured leather grain",
    "application": "Sofa upholstery",
    "width": "140–142 cm",
    "image": "/images/catalog/p62.webp",
    "imageWidth": 807,
    "imageHeight": 1477,
    "variants": [
      {
        "code": "P62",
        "min": 0.9,
        "max": 1,
        "gsm": 340,
        "tolerance": "±5%"
      }
    ]
  },
  {
    "slug": "1001",
    "series": "1001",
    "page": 3,
    "backing": "velveteen-like",
    "grain": "Grain shown on swatch",
    "application": "Sofa upholstery",
    "width": "140–142 cm",
    "image": "/images/catalog/1001.webp",
    "imageWidth": 308,
    "imageHeight": 616,
    "variants": [
      {
        "code": "1001",
        "min": 0.8,
        "max": 0.85,
        "gsm": 520,
        "tolerance": "±5%"
      }
    ]
  },
  {
    "slug": "9001-4001",
    "series": "9001",
    "page": 4,
    "backing": "fleece",
    "grain": "Fine leather grain",
    "application": "Sofa upholstery",
    "width": "140–142 cm",
    "image": "/images/catalog/9001-4001.webp",
    "imageWidth": 962,
    "imageHeight": 1598,
    "variants": [
      {
        "code": "9001",
        "min": 0.8,
        "max": 0.9,
        "gsm": 340,
        "tolerance": "±5%"
      }
    ]
  },
  {
    "slug": "y006",
    "series": "Y006",
    "page": 5,
    "backing": "",
    "grain": "Grain shown on swatch",
    "application": "Sofa upholstery",
    "width": "140–142 cm",
    "image": "/images/catalog/y006.webp",
    "imageWidth": 251,
    "imageHeight": 664,
    "variants": [
      {
        "code": "Y006B",
        "min": 0.9,
        "max": 1,
        "gsm": 340,
        "tolerance": "±5%"
      },
      {
        "code": "Y006D",
        "min": 0.6,
        "max": 0.6,
        "gsm": 260,
        "tolerance": "±5%"
      }
    ]
  },
  {
    "slug": "y007",
    "series": "Y007",
    "page": 6,
    "backing": "",
    "grain": "Leather grain",
    "application": "Sofa upholstery",
    "width": "140–142 cm",
    "image": "/images/catalog/y007.webp",
    "imageWidth": 290,
    "imageHeight": 675,
    "variants": [
      {
        "code": "Y007A",
        "min": 0.9,
        "max": 1,
        "gsm": 340,
        "tolerance": "±5%"
      },
      {
        "code": "Y007B",
        "min": 0.6,
        "max": 0.6,
        "gsm": 260,
        "tolerance": "±5%"
      }
    ]
  },
  {
    "slug": "1015",
    "series": "1015",
    "page": 7,
    "backing": "",
    "grain": "Pebbled leather grain",
    "application": "Sofa upholstery",
    "width": "140–142 cm",
    "image": "/images/catalog/1015.webp",
    "imageWidth": 293,
    "imageHeight": 656,
    "variants": [
      {
        "code": "1015A",
        "min": 1.5,
        "max": 1.5,
        "gsm": 460,
        "tolerance": "±5%"
      },
      {
        "code": "1015B",
        "min": 2,
        "max": 2,
        "gsm": 520,
        "tolerance": "±5%"
      },
      {
        "code": "1015C",
        "min": 0.9,
        "max": 0.9,
        "gsm": 340,
        "tolerance": "±5%"
      }
    ]
  },
  {
    "slug": "2889",
    "series": "2889",
    "page": 8,
    "backing": "",
    "grain": "Pebbled leather grain",
    "application": "Sofa upholstery",
    "width": "140–142 cm",
    "image": "/images/catalog/2889.webp",
    "imageWidth": 295,
    "imageHeight": 695,
    "variants": [
      {
        "code": "2889A",
        "min": 0.5,
        "max": 0.6,
        "gsm": 260,
        "tolerance": ""
      },
      {
        "code": "2889B",
        "min": 0.9,
        "max": 1,
        "gsm": 340,
        "tolerance": "±5%"
      },
      {
        "code": "2889C",
        "min": 1.7,
        "max": 1.7,
        "gsm": 490,
        "tolerance": ""
      }
    ]
  },
  {
    "slug": "ly2888",
    "series": "LY2888",
    "page": 9,
    "backing": "",
    "grain": "Fine pebbled leather grain",
    "application": "Sofa upholstery",
    "width": "140–142 cm",
    "image": "/images/catalog/ly2888.webp",
    "imageWidth": 218,
    "imageHeight": 672,
    "variants": [
      {
        "code": "LY2888A",
        "min": 0.6,
        "max": 0.6,
        "gsm": 250,
        "tolerance": "±5%"
      },
      {
        "code": "LY2888B",
        "min": 0.9,
        "max": 1,
        "gsm": 340,
        "tolerance": "±5%"
      },
      {
        "code": "LY2888C",
        "min": 2,
        "max": 2,
        "gsm": 540,
        "tolerance": "±5%"
      }
    ]
  },
  {
    "slug": "sl2788",
    "series": "SL2788",
    "page": 10,
    "backing": "",
    "grain": "Fine leather grain",
    "application": "Sofa upholstery",
    "width": "140–142 cm",
    "image": "/images/catalog/sl2788.webp",
    "imageWidth": 197,
    "imageHeight": 685,
    "variants": [
      {
        "code": "SL2788A",
        "min": 0.6,
        "max": 0.6,
        "gsm": 250,
        "tolerance": "±5%"
      },
      {
        "code": "SL2788B",
        "min": 0.9,
        "max": 1,
        "gsm": 340,
        "tolerance": "±5%"
      },
      {
        "code": "SL2788C",
        "min": 2,
        "max": 2,
        "gsm": 540,
        "tolerance": "±5%"
      }
    ]
  },
  {
    "slug": "qy2688",
    "series": "QY2688",
    "page": 11,
    "backing": "",
    "grain": "Fine pebbled leather grain",
    "application": "Sofa upholstery",
    "width": "140–142 cm",
    "image": "/images/catalog/qy2688.webp",
    "imageWidth": 227,
    "imageHeight": 727,
    "variants": [
      {
        "code": "QY2688A",
        "min": 0.9,
        "max": 1,
        "gsm": 340,
        "tolerance": "±5%"
      },
      {
        "code": "QY2688C",
        "min": 2,
        "max": 2,
        "gsm": 440,
        "tolerance": "±5%"
      }
    ]
  },
  {
    "slug": "zx2388",
    "series": "ZX2388",
    "page": 12,
    "backing": "",
    "grain": "Pebbled leather grain",
    "application": "Sofa upholstery",
    "width": "140–142 cm",
    "image": "/images/catalog/zx2388.webp",
    "imageWidth": 232,
    "imageHeight": 672,
    "variants": [
      {
        "code": "ZX2388A",
        "min": 0.6,
        "max": 0.6,
        "gsm": 250,
        "tolerance": "±5%"
      },
      {
        "code": "ZX2388B",
        "min": 0.9,
        "max": 0.9,
        "gsm": 340,
        "tolerance": "±5%"
      },
      {
        "code": "ZX2388C",
        "min": 1.9,
        "max": 1.9,
        "gsm": 540,
        "tolerance": "±5%"
      }
    ]
  },
  {
    "slug": "815",
    "series": "815",
    "page": 14,
    "backing": "",
    "grain": "Pebbled leather grain",
    "application": "Sofa upholstery",
    "width": "140–142 cm",
    "image": "/images/catalog/815.webp",
    "imageWidth": 208,
    "imageHeight": 657,
    "variants": [
      {
        "code": "815",
        "min": 1.4,
        "max": 1.5,
        "gsm": 480,
        "tolerance": "±5%"
      }
    ]
  }
]
export const catalogPdf = '/catalog/fanmei-pvc-sofa-fabric.pdf'
const mm = (value: number) => Number.isInteger(value) ? value.toFixed(1) : String(value)
export const formatThickness = (v: CatalogVariant) => (v.min === v.max ? mm(v.min) : mm(v.min) + '–' + mm(v.max)) + ' mm'
export const catalogNotes: Record<string, string> = {
  '9001-4001': 'The catalog specifies 9001 only. Confirm the 4001 construction separately before ordering.',
  'qy2688': 'The catalog does not offer QY2688 at 0.6 mm.',
  '2889': 'Confirm the weight tolerance for 2889A and 2889C before ordering.',
}

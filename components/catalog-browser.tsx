'use client'
import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { catalog, catalogNotes, catalogPdf, formatThickness } from '@/lib/catalog-data'

const options = {
  thickness: [...new Set(catalog.flatMap(item => item.variants.map(formatThickness)))].sort((a, b) => parseFloat(a) - parseFloat(b)),
  weight: [...new Set(catalog.flatMap(item => item.variants.map(variant => variant.gsm)))].sort((a, b) => a - b).map(String),
  grain: [...new Set(catalog.map(item => item.grain).filter(value => value !== 'Grain shown on swatch'))],
  backing: [...new Set(catalog.map(item => item.backing).filter(Boolean))],
  application: [...new Set(catalog.map(item => item.application))],
}
type Filter = keyof typeof options
const labels: Record<Filter, string> = { thickness: 'Thickness', weight: 'Weight (gsm)', grain: 'Grain', backing: 'Backing', application: 'Application' }

export function CatalogBrowser() {
  const [filters, setFilters] = useState<Partial<Record<Filter,string>>>({})
  const entries = catalog.map(item => ({ ...item, variants: item.variants.filter(v =>
    (!filters.thickness || formatThickness(v) === filters.thickness) && (!filters.weight || String(v.gsm) === filters.weight)) }))
    .filter(item => item.variants.length && (!filters.grain || item.grain === filters.grain) &&
      (!filters.backing || item.backing === filters.backing) && (!filters.application || item.application === filters.application))
  return <>
    <div className="catalog-filters">
      {(Object.keys(options) as Filter[]).map(key => <label key={key}>{labels[key]}
        <select value={filters[key] || ''} onChange={event => setFilters({ ...filters, [key]: event.target.value })}>
          <option value="">All</option>{options[key].map(value => <option key={value}>{value}</option>)}
        </select>
      </label>)}
      <button type="button" onClick={() => setFilters({})}>Clear filters</button>
    </div>
    <p role="status">{entries.length} series</p>
    <div className="catalog-grid">{entries.map(item => <article className="product-card catalog-card" key={item.slug}>
      <a href={item.image} aria-label={`Enlarge ${item.series} color card`}><Image src={item.image} alt={`${item.series} original PVC color card`} width={item.imageWidth} height={item.imageHeight} sizes="(max-width: 760px) 70vw, 260px" /></a>
      <div className="product-card-copy">
        <h3><Link href={`/products/series/${item.slug}`}>{item.series}</Link></h3>
        <p>{item.grain} · {item.application}</p>
        <p>Width {item.width} · Backing {item.backing || 'to confirm'}</p>
        <p><a href={catalogPdf + '#page=' + item.page}>Open PDF at page {item.page}</a></p>
        <div className="catalog-table"><table><caption className="visually-hidden">{item.series} construction options</caption>
          <thead><tr><th scope="col">Model</th><th scope="col">Thickness</th><th scope="col">Weight</th></tr></thead>
          <tbody>{item.variants.map(v => <tr key={v.code}><th scope="row"><Link href={{pathname:'/rfq',query:{ product:v.code, source:'/catalog' }}}>{v.code}</Link></th><td>{formatThickness(v)}</td><td>{v.gsm} gsm {v.tolerance}</td></tr>)}</tbody>
        </table></div>
        {catalogNotes[item.slug] && <p>{catalogNotes[item.slug]}</p>}
        <Link className="text-link" href={{pathname:'/rfq',query:{product:item.variants[0].code,source:'/catalog',kind:'swatches'}}}>Request a swatch →</Link>
      </div>
    </article>)}</div>
  </>
}

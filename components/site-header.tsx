'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'

const links = [
  { href: '/products', label: 'Products' },
  { href: '/sample-based-customization', label: 'Sample Matching' },
  { href: '/about', label: 'About' },
  { href: '/factory', label: 'Manufacturing' },
  { href: '/catalog', label: 'Catalog' },
  { href: '/contact', label: 'Contact' },
]

export function SiteHeader() {
  const menu = useRef<HTMLDetailsElement>(null)
  const pathname = usePathname()
  useEffect(() => {
    const el = menu.current
    if (!el) return
    el.open = false
    function outside(event: Event) {
      if (el?.open && event.target instanceof Node && !el.contains(event.target)) el.open = false
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [pathname])

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/" aria-label="FM Fanmei Textile PVC Upholstery Materials – Home">
          <span className="brand-mark">FM</span>
          <span>
            <strong>Fanmei Textile</strong>
            <small>PVC Upholstery Materials</small>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => (
            <Link href={link.href} key={link.href}>{link.label}</Link>
          ))}
        </nav>

        <Link className="button button-small header-quote" href="/rfq">Get FOB Quote</Link>

        <details className="mobile-menu" ref={menu} onKeyDown={event => {
          if (event.key === 'Escape' && event.currentTarget.open) {
            event.currentTarget.open = false
            event.currentTarget.querySelector('summary')?.focus()
          }
        }}>
          <summary aria-label="Menu">Menu</summary>
          <nav aria-label="Mobile navigation" onClick={() => { if (menu.current) menu.current.open = false }}>
            {links.map((link) => (
              <Link href={link.href} key={link.href}>{link.label}</Link>
            ))}
            <Link className="mobile-quote" href="/rfq">Get FOB Quote</Link>
          </nav>
        </details>
      </div>
    </header>
  )
}

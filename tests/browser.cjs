/* eslint-disable @typescript-eslint/no-require-imports */
const { chromium } = require('playwright')
const assert = require('node:assert/strict')

const base = process.env.TEST_SITE_URL || 'http://localhost:3000'
async function main() {
  const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || undefined })
  try {
    const routes = await (await fetch(base + '/sitemap.xml')).text()
    const urls = [...routes.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url))
    assert.ok(urls.length >= 30)
    assert.equal(new Set(urls.map(url => url.href)).size, urls.length)
    assert.ok(urls.every(url => url.origin === 'https://www.fanmeitextile.com'))
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const context = await browser.newContext({ viewport })
      const page = await context.newPage()
      const errors = new Set()
      page.on('pageerror', error => errors.add(error.message))
      page.on('request', req => {
        if (/google-analytics\.com|googletagmanager\.com/.test(req.url())) errors.add('Unexpected analytics request')
      })
      const links = new Set()
      page.on('response', response => {
        if (response.status() >= 400 && response.url().startsWith(base)) errors.add(response.status() + ' ' + response.url())
      })
      for (const url of urls) {
        const response = await page.goto(base + url.pathname)
        assert.equal(response.status(), 200, url.pathname)
        assert.equal(new URL(await page.locator('link[rel=canonical]').getAttribute('href')).href, url.href)
        assert.equal(new URL(await page.locator('meta[property="og:url"]').getAttribute('content')).href, url.href)
        assert.equal(await page.locator('main h1').count(), 1, url.pathname)
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), 'Horizontal overflow at ' + url.pathname)
        for (const href of await page.locator('a[href^="/"]').evaluateAll(a => a.map(el => el.getAttribute('href')))) {
          links.add(new URL(href, base).pathname)
        }
      }
      if (viewport.width < 500) {
        const menu = page.locator('.mobile-menu summary')
        await menu.click()
        await page.keyboard.press('Escape')
        assert.equal(await page.locator('.mobile-menu').evaluate(el => el.open), false)
        await menu.click()
        await page.locator('.mobile-menu a[href="/contact"]').click()
        await page.waitForURL('**/contact')
        assert.equal(await page.locator('.mobile-menu').evaluate(el => el.open), false)
      }
      const results = await Promise.all([...links].map(async href => [href, (await fetch(base + href, { method: 'HEAD' })).status]))
      assert.deepEqual(results.filter(([, status]) => status >= 400), [], 'Broken internal links')
      await page.goto(base + '/catalog')
      assert.equal(await page.locator('.catalog-card').count(), 12)
      const cards = page.locator('.catalog-card img')
      assert.equal(await cards.count(), 12)
      for (const card of await cards.all()) {
        await card.scrollIntoViewIfNeeded()
        await card.evaluate(img => img.decode())
        assert.ok(await card.evaluate(img => img.naturalWidth > 0))
      }
      const openForm = page.getByRole('link', { name:'Open inquiry form' })
      assert.match(await openForm.getAttribute('href'), /^\/rfq\?/)
      await openForm.click()
      await page.locator('input[name=name]').waitFor({ state:'visible' })
      if (new URL(page.url()).pathname !== '/catalog') await page.goto(base + '/catalog')
      await page.getByRole('combobox', { name:'Backing', exact:true }).selectOption('fleece')
      assert.equal(await page.locator('.catalog-card').count(), 2)
      const pdf = await context.request.get(base + '/catalog/fanmei-pvc-sofa-fabric.pdf')
      assert.equal(pdf.status(), 200)
      assert.ok(pdf.headers()['content-type'].includes('application/pdf'))
      assert.equal((await pdf.body()).subarray(0,5).toString(), '%PDF-')
      await page.goto(base + '/rfq?source=%2Fcatalog&product=815&kind=swatches')
      assert.equal(await page.getByRole('combobox', { name:'Product (optional)', exact:true }).inputValue(), '815')
      await page.getByRole('button', { name:'Send inquiry' }).click()
      assert.equal(await page.locator('input[name=name]').evaluate(el => el.validity.valueMissing), true)
      await page.locator('input[name=name]').fill('SYNTHETIC QA')
      await page.locator('input[name=contact]').fill('qa@example.invalid')
      await page.locator('textarea[name=requirements]').fill('Synthetic browser test only.')
      await page.locator('input[name=privacy]').check()
      await page.getByRole('button', { name:'Send inquiry' }).click()
      assert.match(await page.locator('.inquiry-error').textContent(), /temporarily unavailable/)
      assert.deepEqual([...errors], [], 'Unexpected browser/network errors')
      await context.close()
    }
    const response = await fetch(base + '/api/inquiries', { method:'POST', headers:{ Origin:'https://www.fanmeitextile.com' } })
    assert.equal(response.status, 503)
    assert.equal((await response.json()).saved, undefined)
    assert.equal((await fetch(base + '/api/admin/inquiries')).status, 401)
  } finally {
    await browser.close()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })

/* eslint-disable @typescript-eslint/no-require-imports */
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.env.TEST_SITE_URL || 'http://localhost:3000'
async function main() {
  const browser = await chromium.launch({channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || undefined})
  try {
    const page = await browser.newPage()
    const issues = []
    for (const path of ['/', '/catalog', '/products/series/815', '/contact', '/rfq']) {
      const res = await page.goto(base + path)
      assert.equal(res.status(), 200)
      for (const width of [320, 360, 768, 821, 912, 1024, 1051, 1280]) {
        await page.setViewportSize({ width, height: 850 })
        const m = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth - innerWidth,
          header: document.querySelector('.header-inner').offsetHeight,
        }))
        if (path === '/' && width <= 760) {
          const hero = await page.locator('.home-hero-content').boundingBox()
          assert.ok(hero.width >= width - 2, 'Mobile introduction should fill the available width')
        }
        if (m.overflow > 2 || m.header > 95) issues.push({ path, width, ...m })
      }
    }
    console.log('Responsive checks:', JSON.stringify(issues))
    assert.equal(issues.length, 0)
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })

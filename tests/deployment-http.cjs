/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict')
const http = require('node:http')
const port = Number(process.env.TEST_PORT || 3000)
const www = 'www.fanmeitextile.com'
const path = '/contact?source=deployment'
const read = (host, route = path) => new Promise((resolve, reject) => {
  http.get({ host: '127.0.0.1', port, path: route, headers: { host } }, res => {
    let body = ''
    res.on('data', part => { body += part })
    res.on('end', () => resolve({ status: res.statusCode, ...res.headers, body }))
  }).on('error', reject)
})

async function verify() {
  const preview = process.argv.includes('--preview')
  const host = preview ? 'deploy-preview-4--test.netlify.app' : www
  const page = await read(host)
  assert.equal(page.status, 200)
  assert.equal(page['x-content-type-options'], 'nosniff')
  assert.equal((await read(host, '/api/admin/retry-notifications')).status, 401)
  assert.equal(page.location, undefined)
  assert.equal(page['x-robots-tag'], preview ? 'noindex, nofollow' : undefined)
  const robots = await read(host, '/robots.txt')
  const sitemap = await read(host, '/sitemap.xml')
  assert.equal(robots.status, 200)
  assert.equal(sitemap.status, 200)
  assert.equal(robots.body.includes('Sitemap: https://' + www + '/sitemap.xml'), !preview)
  const urls = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
  assert.equal(urls.length, preview ? 0 : 46)
  assert.ok(urls.every(url => new URL(url).hostname === www))
  assert.equal((await read('unknown.invalid'))['x-robots-tag'], 'noindex, nofollow')
  if (preview) {
    assert.equal((await read(www)).status, 503)
    assert.equal((await read('test.vercel.app'))['x-robots-tag'], 'noindex, nofollow')
  } else {
    for (const url of urls) {
      const result = await read(www, new URL(url).pathname)
      assert.equal(result.status, 200, url)
      assert.doesNotMatch(result['x-robots-tag'] || '', /noindex/i, url)
      assert.doesNotMatch(result.body, /<meta[^>]+name="robots"[^>]+noindex/i, url)
    }
    for (const alias of ['fanmeitextile.com', 'test.netlify.app', 'test.vercel.app']) {
      const result = await read(alias)
      assert.equal(result.status, 308)
      assert.equal(result.location, 'https://' + www + path)
    }
  }
  console.log('HTTP policy passed:', preview ? 'preview' : 'production', urls.length, 'sitemap URLs')
}
verify().catch(error => { console.error(error.message); process.exitCode = 1 })

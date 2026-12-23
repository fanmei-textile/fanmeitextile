import test from 'node:test'
import assert from 'node:assert/strict'
import { canonicalHost, hostPolicy, resolveDeployment } from '../lib/deployment.ts'
import { authorizeAdmin, authorizeSchedule, checkOrigin, databaseConfigured, notificationRecipient, clientHash } from '../lib/inquiry-server.ts'
import { createHmac } from 'node:crypto'

const net = { SITE_NAME: 'public-site', FANMEI_ENV: 'production' }
const privateSite = { SITE_NAME: 'fanmei-textile-phase3-test', VERCEL_ENV: 'preview' }
const prod = { CONTEXT: 'production', ...net }
const preview = { CONTEXT: 'deploy-preview', ...privateSite }
const request = (origin: string) => new Request(origin, { headers: { origin } })

function isolated(vars: Record<string, string>, check: () => void) {
  const original = process.env
  try {
    process.env = { ...vars }
    check()
  } finally { process.env = original }
}

test('Netlify build and bare function runtime agree, including private Live', () => {
  for (const [build, runtime, expected] of [
    [prod, net, 'production'],
    [preview, privateSite, 'preview'],
    [{ ...privateSite, CONTEXT: 'production' }, privateSite, 'preview'],
    [{ CONTEXT: 'branch-deploy' }, { SITE_NAME: 'other', FANMEI_ENV: 'preview' }, 'preview'],
  ] as const) {
    const stamp = resolveDeployment(build).target
    assert.equal(resolveDeployment(runtime, stamp).mode, expected)
  }
})
test('platform environment detection does not treat NODE_ENV production as a public release', () => {
  assert.equal(resolveDeployment({ NODE_ENV: 'production' }).mode, 'development')
  assert.equal(resolveDeployment({ CONTEXT: 'dev' }).mode, 'development')
  for (const mode of ['preview', 'production', 'development']) {
    assert.equal(resolveDeployment({ VERCEL: '1', VERCEL_ENV: mode }).mode, mode)
  }
})
test('invalid, missing and inconsistent host signals fail closed', () => {
  for (const vars of [{ CONTEXT: 'wrong' }, { VERCEL: '1' }, { NETLIFY: 'true' }, { CONTEXT: 'production' },
    { ...prod, VERCEL_ENV: 'preview' }, { ...prod, INQUIRY_TEST_RECIPIENT: 'test@example.invalid' },
    { ...preview, FANMEI_ENV: 'production' }, { ...preview, VERCEL: '1' }]) {
    assert.throws(() => resolveDeployment(vars), /configuration/)
  }
  assert.throws(() => resolveDeployment(net, 'netlify/preview'), /mismatch/)
})
test('canonical host never loops, production aliases redirect, private hosts stay private', () => {
  assert.equal(hostPolicy('production', canonicalHost), 'index')
  for (const host of ['fanmeitextile.com', 'deploy.netlify.app', 'deploy.vercel.app']) {
    assert.equal(hostPolicy('production', host), 'redirect')
  }
  for (const host of ['deploy.netlify.app', 'deploy.vercel.app', 'localhost']) {
    assert.equal(hostPolicy('preview', host), 'noindex')
  }
  assert.equal(hostPolicy('preview', canonicalHost), 'invalid')
  assert.equal(hostPolicy('production', 'unrelated.netlify.app.example.org'), 'noindex')
})
test('only production uses approved mailbox, previews must set a test address', () => {
  for (const vars of [net, { VERCEL_ENV: 'production' }]) isolated(vars, () => {
    assert.equal(notificationRecipient(), 'wt657200@gmail.com')
    checkOrigin(request('https://' + canonicalHost))
    assert.throws(() => checkOrigin(request('https://test.netlify.app')))
  })
  isolated({ ...preview, INQUIRY_ALLOWED_ORIGINS: 'https://test.netlify.app' }, () => {
    assert.throws(() => notificationRecipient(), /test recipient/)
    process.env.INQUIRY_TEST_RECIPIENT = 'test@example.invalid'
    assert.equal(notificationRecipient(), 'test@example.invalid')
    checkOrigin(request('https://test.netlify.app'))
    assert.throws(() => checkOrigin(request('https://' + canonicalHost)))
  })
})
test('wrong database origins are rejected before network access', () => {
  for (const vars of [net, privateSite]) isolated({ ...vars, SUPABASE_URL: 'https://unrelated.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'synthetic', INQUIRY_IP_SALT: 'synthetic' }, () => {
    assert.throws(() => databaseConfigured(), /database does not match/)
  })
})
test('Netlify cannot fall back to a shared local rate limit bucket', () => {
  isolated({ ...net, INQUIRY_IP_SALT: 'synthetic' }, () => {
    const req = request('https://' + canonicalHost)
    assert.throws(() => clientHash(req))
    process.env.INQUIRY_NETLIFY_IP_PROOF = 'true'
    assert.throws(() => clientHash(req))
    const bucket = 'a'.repeat(64)
    req.headers.set('x-fanmei-client-bucket', bucket)
    req.headers.set('x-fanmei-client-proof', createHmac('sha256', 'synthetic').update('netlify-inquiry:' + bucket).digest('hex'))
    assert.equal(clientHash(req), bucket)
  })
})

test('scheduled delivery is restricted to Vercel production and separate from admin access', () => {
  const secret = 's'.repeat(40), admin = 'a'.repeat(40)
  const auth = (authorization: string) => new Request('https://' + canonicalHost, { headers: { authorization } })
  const vars = { VERCEL_ENV: 'production', CRON_SECRET: secret, INQUIRY_ADMIN_TOKEN: admin }
  isolated(vars, () => {
    authorizeSchedule(auth('Bearer ' + secret))
    authorizeAdmin(auth('Bearer ' + admin))
    assert.throws(() => authorizeAdmin(auth(admin)))
    assert.throws(() => authorizeAdmin(auth('Bearer ' + secret)))
    assert.throws(() => authorizeSchedule(auth('Bearer ' + admin)))
  })
  for (const env of [{ ...vars, VERCEL_ENV: 'preview' }, { ...vars, ...prod }, { ...vars, CRON_SECRET: '' }, { ...vars, INQUIRY_ADMIN_TOKEN: secret }]) {
    isolated(env, () => assert.throws(() => authorizeSchedule(auth('Bearer ' + secret))))
  }
})

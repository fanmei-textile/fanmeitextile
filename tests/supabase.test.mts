import test from 'node:test'
import assert from 'node:assert/strict'
import { rpc } from '../lib/inquiry-server.ts'

test('Supabase RPC uses opaque secrets only as apikey and preserves legacy JWT auth', async () => {
  const original = process.env
  try {
    for (const key of ['sb_secret_synthetic', 'legacy.synthetic.jwt']) {
      process.env = { SUPABASE_URL: 'https://local.invalid', SUPABASE_SERVICE_ROLE_KEY: key, INQUIRY_IP_SALT: 'synthetic' }
      const originalFetch = globalThis.fetch
      try {
        globalThis.fetch = async (_, init) => {
          const headers = new Headers(init?.headers)
          assert.equal(headers.get('apikey'), key)
          assert.equal(headers.get('authorization'), key.startsWith('sb_') ? null : 'Bearer ' + key)
          return Response.json({ ok: true })
        }
        assert.deepEqual(await rpc('test', {}), { ok: true })
      } finally { globalThis.fetch = originalFetch }
    }
  } finally { process.env = original }
})

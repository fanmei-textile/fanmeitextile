import assert from 'node:assert/strict'
import test from 'node:test'
import { validateInquiry, validateFileHeader, csvCell, safePath, MAX_BODY_BYTES, MAX_FILES, MAX_FILE_BYTES } from '../lib/inquiry-validation.ts'
import { catalog, formatThickness } from '../lib/catalog-data.ts'

const valid = { name:'SYNTHETIC QA', contact:'qa@example.invalid', requirements:'Test furniture sample only.', privacy:'accepted' }

test('only a valid contact, name, requirements and privacy acknowledgement are needed', () => {
  assert.equal(validateInquiry(valid).kind, 'quote')
  assert.equal(validateInquiry({ ...valid, contact:'+1 202 555 0101' }).contact, '+1 202 555 0101')
  for (const values of [{name:''}, {contact:'bad'}, {requirements:''}, {privacy:''}, {website:'filled'}]) {
    assert.throws(() => validateInquiry({ ...valid, ...values }))
  }
})
test('attribution excludes personal data, and CSV text cannot become a formula', () => {
  assert.deepEqual(validateInquiry({...valid, utm_source:'Google', utm_medium:'buyer@example.invalid'}).campaign, {utm_source:'google'})
  assert.equal(safePath('//example.invalid/'), '/')
  assert.equal(safePath('/contact?email=qa@example.invalid'), '/')
  assert.equal(csvCell('=1+1'), '"\'=1+1"')
})
test('upload limits fit the default Vercel function limit and signatures must match type', () => {
  assert.ok(MAX_FILE_BYTES * MAX_FILES < MAX_BODY_BYTES && MAX_BODY_BYTES < 4_500_000)
  assert.doesNotThrow(() => validateFileHeader(Uint8Array.of(255,216,255), 'image/jpeg'))
  assert.throws(() => validateFileHeader(Uint8Array.of(255,216,255), 'image/png'))
  assert.throws(() => validateFileHeader(new TextEncoder().encode('<svg>'), 'image/svg+xml'))
})
test('catalog keeps series identities, corrections and page references', () => {
  const variant = (code: string) => catalog.flatMap(item => item.variants).find(v => v.code === code)!
  assert.equal(formatThickness(variant('815')), '1.4–1.5 mm')
  assert.equal(formatThickness(variant('QY2688C')), '2.0 mm')
  assert.equal(variant('9001').gsm, 340)
  assert.equal(catalog.find(item => item.series === 'P62')?.width, '140–142 cm')
  assert.ok(catalog.some(item => item.slug === '2889'))
  assert.ok(!catalog.some(item => item.slug === '288'))
  assert.equal(new Set(catalog.map(item => item.page)).size, catalog.length)
})

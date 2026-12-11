import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { InquiryError, type Inquiry } from './inquiry-validation'

export function databaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.INQUIRY_IP_SALT)
}

export async function rpc<T>(name: string, body: Record<string, unknown>): Promise<T> {
  if (!databaseConfigured()) throw new InquiryError(503, 'unavailable', 'Online inquiries are temporarily unavailable. Please contact us by WhatsApp or email.')
  const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}` },
    body: JSON.stringify(body), cache: 'no-store', signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) {
    // Never expose provider responses, customer content or credentials.
    const error = await response.json().catch(() => ({}))
    if (error.message === 'rate_limited') throw new InquiryError(429, 'rate_limited', 'Too many requests. Please try again later.')
    if (error.message === 'idempotency_conflict') throw new InquiryError(409, 'idempotency_conflict', 'This submission changed. Refresh the page and submit again.')
    throw new InquiryError(503, 'storage_unavailable', 'We could not confirm your inquiry was saved. Please retry with the same form or contact us directly.')
  }
  return response.json() as Promise<T>
}

export function clientHash(request: Request) {
  if (process.env.INQUIRY_NETLIFY_IP_PROOF === 'true') {
    const salt = process.env.INQUIRY_IP_SALT
    const bucket = request.headers.get('x-fanmei-client-bucket') || ''
    const proof = request.headers.get('x-fanmei-client-proof') || ''
    const hexDigest = /^[a-f0-9]{64}$/
    if (!salt || !hexDigest.test(bucket) || !hexDigest.test(proof)) {
      throw new InquiryError(503, 'unavailable', 'Online inquiries are temporarily unavailable.')
    }
    const expected = createHmac('sha256', salt).update(`netlify-inquiry:${bucket}`).digest()
    if (!timingSafeEqual(expected, Buffer.from(proof, 'hex'))) {
      throw new InquiryError(503, 'unavailable', 'Online inquiries are temporarily unavailable.')
    }
    return bucket
  }

  // Vercel overwrites x-vercel-forwarded-for. Do not trust arbitrary forwarded headers.
  const address = process.env.VERCEL ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() : 'local-test'
  if (!address || !process.env.INQUIRY_IP_SALT) throw new InquiryError(503, 'unavailable', 'Please use WhatsApp or email while online inquiries are unavailable.')
  return createHmac('sha256', process.env.INQUIRY_IP_SALT).update(address).digest('hex')
}

export function authorizeAdmin(request: Request) {
  const expected = process.env.INQUIRY_ADMIN_TOKEN
  const supplied = request.headers.get('authorization')?.replace(/^Bearer /, '') || ''
  if (!expected || expected.length < 32 || supplied.length > 256) throw new InquiryError(401, 'unauthorized', 'Authorization required.')
  const digest = (s: string) => createHash('sha256').update(s).digest()
  if (!timingSafeEqual(digest(expected), digest(supplied))) throw new InquiryError(401, 'unauthorized', 'Authorization required.')
}

export function checkOrigin(request: Request) {
  const origin = request.headers.get('origin')
  const allowed = new Set(['https://www.fanmeitextile.com', ...(process.env.INQUIRY_ALLOWED_ORIGINS || '').split(',').filter(Boolean)])
  if (process.env.VERCEL_URL) allowed.add(`https://${process.env.VERCEL_URL}`)
  if (process.env.NODE_ENV !== 'production') allowed.add('http://localhost:3000')
  if (!origin || !allowed.has(origin)) throw new InquiryError(403, 'origin_denied', 'Please submit using the website form.')
}

export async function verifyChallenge(token: string, hostname: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) throw new InquiryError(503, 'unavailable', 'Online inquiries are temporarily unavailable. Please use WhatsApp or email.')
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({secret, response: token}), signal: AbortSignal.timeout(10000) })
  const result = await response.json() as { success?: boolean; hostname?: string; action?: string }
  if (!response.ok || !result.success || result.hostname !== hostname || result.action !== 'inquiry') throw new InquiryError(400, 'challenge_failed', 'Please complete the security check and try again.')
}

type Notification = { id: string; payload: Inquiry; attempt: number }
function inquiryEmail({ id, payload }: Notification) {
  const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  const visibleRows = (rows: Array<[string, string | undefined]>) => rows
    .flatMap(([label, value]) => value?.trim() ? [[label, value.trim()] as const] : [])
  const requestTypes = { quote: 'Factory quote', swatches: 'Physical swatches', sample: 'Sample matching', catalog: 'Electronic catalog' }
  const keyFields = visibleRows([
    ['Customer contact', payload.contact],
    ['Product', payload.product],
    ['Quantity', payload.quantity],
  ])
  const details = visibleRows([
    ['Customer name', payload.name], ['Company', payload.company], ['Country', payload.country],
    ['Request type', requestTypes[payload.kind]], ['Thickness', payload.thickness],
    ['Weight', payload.weight], ['Color', payload.color], ['Backing', payload.backing],
    ['Form source', payload.source], ['Entry page', payload.entry],
    ['Campaign source', payload.campaign?.utm_source], ['Campaign medium', payload.campaign?.utm_medium],
    ['Consent version', payload.consentVersion],
  ])
  const reference = `Inquiry reference: ${id}`
  const photos = 'Reference photos are available only through the authenticated inquiry manager.'
  const requirements = payload.requirements?.trim()
  const toText = (rows: typeof keyFields) => rows.map(([label, value]) => `${label}: ${value}`).join('\n')
  const toHtml = (rows: typeof keyFields) => rows.map(([label, value]) =>
    `<p style="margin:0 0 8px"><strong>${label}:</strong> ${escapeHtml(value)}</p>`
  ).join('')
  return {
    text: [reference, toText(keyFields), requirements && `Requirements\n${requirements}`, toText(details), photos]
      .filter(Boolean).join('\n\n'),
    html: `<div style="font:16px/1.5 Arial,sans-serif;color:#20242b">
      <h1 style="font-size:22px;margin:0 0 8px">New Fanmei inquiry</h1>
      <p style="margin:0 0 20px;color:#424953">${escapeHtml(reference)}</p>
      ${toHtml(keyFields)}
      ${requirements ? `<h2 style="font-size:18px;margin:18px 0 6px">Requirements</h2><p>${escapeHtml(requirements).replace(/\r?\n/g, '<br>')}</p>` : ''}
      ${details.length ? `<h2 style="font-size:18px;margin:18px 0 6px">Additional details</h2>${toHtml(details)}` : ''}
      <p style="margin:20px 0 0;color:#424953">${photos}</p>
    </div>`,
  }
}

export async function deliverNotification(id?: string) {
  const sender = process.env.RESEND_FROM
  if (process.env.VERCEL_ENV !== 'production' && !process.env.INQUIRY_TEST_RECIPIENT) return 'pending'
  if (!process.env.RESEND_API_KEY || !sender || process.env.RESEND_DOMAIN_VERIFIED !== 'true') return 'pending'
  if (/[\r\n]/.test(sender) || !/@(?:[a-z0-9-]+\.)*fanmeitextile\.com>?$/i.test(sender)) return 'pending'
  // Lease/retry state is durable; concurrent retries cannot send the same queued message.
  const job = await rpc<Notification | null>('claim_inquiry_notification', { p_id: id || null })
  if (!job) return 'pending'
  let sent = false
  try {
    const envelope = {
      from: sender, to: [process.env.INQUIRY_TEST_RECIPIENT || 'wt657200@gmail.com'],
      ...(job.payload.contact.includes('@') ? { reply_to: job.payload.contact } : {}),
      subject: `Fanmei inquiry ${job.id}`,
    }
    const send = (body: { text: string; html?: string }) => fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `inquiry-${job.id}` },
      body: JSON.stringify({ ...envelope, ...body }),
      signal: AbortSignal.timeout(10000),
    })
    const response = await send(inquiryEmail(job))
    sent = response.ok
    if (response.status === 409 && (await response.json().catch(() => null))?.name === 'invalid_idempotent_request') {
      // A deployment can interrupt a retry after Resend has already accepted the old format.
      // Replay that exact request with the same key so Resend can return its original result.
      const fields = Object.entries(job.payload).map(([key, value]) => `${key}: ${typeof value === 'object' ? JSON.stringify(value) : value}`)
      const text = `Inquiry ${job.id}\n\n${fields.join('\n')}\n\nReference photos are available only through the authenticated inquiry manager.`
      sent = (await send({ text })).ok
    }
  } catch { sent = false }
  await rpc('finish_inquiry_notification', { p_id: job.id, p_attempt: job.attempt, p_sent: sent })
  return sent ? 'sent' : 'pending'
}

export function failure(error: unknown) {
  const known = error instanceof InquiryError
  return Response.json({ error: known ? error.code : 'unavailable', message: known ? error.message : 'We could not confirm your submission. Please retry or contact us directly.' }, { status: known ? error.status : 503, headers: { 'Cache-Control': 'no-store', ...(known && error.status === 429 ? { 'Retry-After': '900' } : {}) } })
}

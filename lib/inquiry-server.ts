import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { InquiryError, type Inquiry } from './inquiry-validation.ts'
import { canonicalHost, configError, deployment } from './deployment.ts'

// Pin the two approved REST origins without publishing project identifiers.
const projectDigests = {
  production: '3c7d813cca8a75dc17ebd841da7de56cd6f4e3b135b46d0a53616c19a7a4c404',
  preview: '82b89d530bef48301bd6909affc480dde915c6fa434dd3bc01cdc3cf045afadc',
}

export function databaseConfigured() {
  const { mode } = deployment()
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.INQUIRY_IP_SALT) {
    if (mode === 'production') configError('incomplete production database configuration')
    return false
  }
  const url = new URL(process.env.SUPABASE_URL)
  if (url.pathname !== '/' || url.username || url.password || url.search || url.hash) configError('invalid database URL')
  const digest = createHash('sha256').update(url.origin).digest('hex')
  if (mode === 'development' ? digest === projectDigests.production : digest !== projectDigests[mode]) {
    configError('database does not match deployment')
  }
  return true
}

export async function rpc<T>(name: string, body: Record<string, unknown>, timeout = 12000): Promise<T> {
  if (!databaseConfigured()) throw new InquiryError(503, 'unavailable', 'Online inquiries are temporarily unavailable. Please contact us by WhatsApp or email.')
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
  const headers: Record<string, string> = { 'Content-Type': 'application/json', apikey: key }
  if (!key.startsWith('sb_')) headers.Authorization = 'Bearer ' + key
  const response = await fetch(new URL(`/rest/v1/rpc/${name}`, process.env.SUPABASE_URL), {
    method: 'POST', headers,
    body: JSON.stringify(body), cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(timeout),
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
  const { platform, mode } = deployment()
  if (platform === 'netlify' && mode !== 'development') {
    if (process.env.INQUIRY_NETLIFY_IP_PROOF !== 'true') configError('missing Netlify client verification')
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
  const address = mode === 'development' ? 'local-test' : request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()
  if (!address || !process.env.INQUIRY_IP_SALT) throw new InquiryError(503, 'unavailable', 'Please use WhatsApp or email while online inquiries are unavailable.')
  return createHmac('sha256', process.env.INQUIRY_IP_SALT).update(address).digest('hex')
}

export function authorizeAdmin(request: Request) {
  requireBearer(request, process.env.INQUIRY_ADMIN_TOKEN)
}

export function authorizeSchedule(request: Request) {
  const secret = process.env.CRON_SECRET
  if (deployment().target !== 'vercel/production' || secret === process.env.INQUIRY_ADMIN_TOKEN) {
    throw new InquiryError(401, 'unauthorized', 'Authorization required.')
  }
  requireBearer(request, secret)
}

function requireBearer(request: Request, expected?: string) {
  const supplied = request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1] || ''
  if (!expected || expected.length < 32 || supplied.length > 256) throw new InquiryError(401, 'unauthorized', 'Authorization required.')
  const digest = (s: string) => createHash('sha256').update(s).digest()
  if (!timingSafeEqual(digest(expected), digest(supplied))) throw new InquiryError(401, 'unauthorized', 'Authorization required.')
}

export function checkOrigin(request: Request) {
  const origin = request.headers.get('origin')
  const { mode, platform } = deployment()
  const official = 'https://' + canonicalHost
  const allowed = new Set((process.env.INQUIRY_ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean))
  if (mode === 'production') {
    if ([...allowed].some(value => value !== official)) configError('unexpected production origin')
    allowed.add(official)
  } else {
    if (allowed.has(official)) configError('public origin configured outside production')
    if (platform === 'vercel' && process.env.VERCEL_URL) allowed.add(`https://${process.env.VERCEL_URL}`)
    if (mode === 'development') allowed.add('http://localhost:3000')
  }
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

export function notificationRecipient() {
  if (deployment().mode === 'production') return 'wt657200@gmail.com'
  const test = process.env.INQUIRY_TEST_RECIPIENT
  if (!test || !/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(test)) configError('missing or invalid test recipient')
  return test
}

export async function deliverNotification(id?: string) {
  const sender = process.env.RESEND_FROM
  const recipient = notificationRecipient()
  if (!process.env.RESEND_API_KEY || !sender || process.env.RESEND_DOMAIN_VERIFIED !== 'true' ||
      /[\r\n]/.test(sender) || !/@(?:[a-z0-9-]+\.)*fanmeitextile\.com>?$/i.test(sender)) configError('invalid mail configuration')
  // Lease/retry state is durable; concurrent retries cannot send the same queued message.
  // Bound claim + up to two sends + finish to 24s of I/O on a 30s schedule.
  const job = await rpc<Notification | null>('claim_inquiry_notification', { p_id: id || null }, 5000)
  if (!job) return 'pending'
  let sent = false
  try {
    const envelope = {
      from: sender, to: [recipient],
      ...(job.payload.contact.includes('@') ? { reply_to: job.payload.contact } : {}),
      subject: `Fanmei inquiry ${job.id}`,
    }
    const send = (body: { text: string; html?: string }) => fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `inquiry-${job.id}` },
      body: JSON.stringify({ ...envelope, ...body }),
      signal: AbortSignal.timeout(7000),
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
  await rpc('finish_inquiry_notification', { p_id: job.id, p_attempt: job.attempt, p_sent: sent }, 5000)
  return sent ? 'sent' : 'pending'
}

export function failure(error: unknown) {
  const known = error instanceof InquiryError
  return Response.json({ error: known ? error.code : 'unavailable', message: known ? error.message : 'We could not confirm your submission. Please retry or contact us directly.' }, { status: known ? error.status : 503, headers: { 'Cache-Control': 'no-store', ...(known && error.status === 429 ? { 'Retry-After': '900' } : {}) } })
}

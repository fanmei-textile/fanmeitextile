import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { checkOrigin, clientHash, deliverNotification, failure, rpc, verifyChallenge, databaseConfigured } from '@/lib/inquiry-server'
import { InquiryError, MAX_BODY_BYTES, MAX_FILES, MAX_FILE_BYTES, validateFileHeader, validateInquiry } from '@/lib/inquiry-validation'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(request: Request) {
  const started = performance.now()
  try {
    checkOrigin(request)
    if (!databaseConfigured()) throw new InquiryError(503, 'unavailable', 'Online inquiries are temporarily unavailable. Please contact us by WhatsApp or email.')
    const key = request.headers.get('idempotency-key') || ''
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key)) throw new InquiryError(400, 'invalid_key', 'Refresh the form and try again.')
    if (!request.headers.get('content-type')?.startsWith('multipart/form-data;')) throw new InquiryError(415, 'invalid_type', 'Please use the inquiry form.')
    // Enforce the limit while streaming, including requests without Content-Length.
    if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) throw new InquiryError(413, 'too_large', 'Please keep all photos below 2.7 MB total.')
    const reader = request.body?.getReader()
    if (!reader) throw new InquiryError(400, 'empty_body', 'Empty submission.')
    const chunks: Uint8Array[] = []; let size = 0
    for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > MAX_BODY_BYTES) { await reader.cancel(); throw new InquiryError(413, 'too_large', 'Please keep all photos below 2.7 MB total.') }; chunks.push(value) }
    const data = await new Response(Buffer.concat(chunks), { headers: { 'Content-Type': request.headers.get('content-type')! } }).formData()
    const values: Record<string, unknown> = {}
    for (const [name, value] of data) if (name !== 'photos') { if (name in values) throw new InquiryError(400, 'duplicate_field', 'Invalid form fields.'); values[name] = value }
    const inquiry = validateInquiry(values)
    const files = data.getAll('photos').filter(v => typeof v !== 'string' && v.size > 0) as File[]
    if (data.getAll('photos').some(v => typeof v === 'string') || files.length > MAX_FILES) throw new InquiryError(400, 'invalid_files', 'Upload at most three photos.')
    await verifyChallenge(String(values['cf-turnstile-response'] || ''), new URL(request.headers.get('origin')!).hostname)
    const photos = []
    for (const file of files) {
      if (file.size > MAX_FILE_BYTES) throw new InquiryError(413, 'file_too_large', 'Each photo must be no larger than 900 KB.')
      const bytes = Buffer.from(await file.arrayBuffer()); validateFileHeader(bytes, file.type)
      try {
        // Decode the entire image and re-encode, rejecting malformed files, bombs and animation.
        const pipeline = sharp(bytes, { limitInputPixels: 20_000_000, failOn: 'warning' })
        const metadata = await pipeline.metadata()
        if ((metadata.pages || 1) > 1) throw new Error('animated')
        const clean = await pipeline.rotate().resize({width: 1920, height: 1920, fit:'inside', withoutEnlargement:true}).jpeg({ quality: 82 }).toBuffer()
        photos.push({ data: clean.toString('base64'), type: 'image/jpeg', size: clean.length })
      } catch { throw new InquiryError(400, 'invalid_file', 'A photo could not be safely decoded. Please choose a different image.') }
    }
    const payloadHash = createHash('sha256').update(JSON.stringify({inquiry, photos})).digest('hex')
    const saved = await rpc<{ id: string; duplicate: boolean }>('submit_inquiry', { p_key: key, p_hash: payloadHash, p_ip: clientHash(request), p_payload: inquiry, p_photos: photos })
    // Storage is already committed. A notification failure must never erase a lead.
    let notification = 'pending'
    // Return the committed ID when a slow upload leaves insufficient time for the lease.
    if (performance.now() - started < 28000) {
      try { notification = await deliverNotification(saved.id) }
      catch { console.error('[Fanmei] notification deferred after save') }
    }
    return Response.json({ id: saved.id, saved: true, duplicate: saved.duplicate, notification }, { status: saved.duplicate ? 200 : 201, headers: { 'Cache-Control': 'no-store' } })
  } catch (error) { return failure(error) }
}

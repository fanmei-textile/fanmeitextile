export const MAX_FILES = 3
export const MAX_FILE_BYTES = 900_000
export const MAX_BODY_BYTES = 3_000_000

export class InquiryError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export type Inquiry = {
  name: string; contact: string; requirements: string; product: string; kind: 'quote' | 'swatches' | 'sample' | 'catalog'
  company: string; country: string; thickness: string; weight: string; color: string; backing: string; quantity: string
  source: string; entry: string; campaign: Record<string, string>; consentVersion: string
}

export function safePath(value: unknown): string {
  if (typeof value !== 'string' || !/^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(value)) return '/'
  return value.slice(0, 200)
}

export function validateInquiry(input: Record<string, unknown>): Inquiry {
  const read = (key: string, max: number, required = false) => {
    const value = input[key]
    if (value !== undefined && typeof value !== 'string') throw new InquiryError(400, 'invalid_input', 'Please check the form fields.')
    const text = String(value ?? '').trim()
    if (text.length > max || (required && !text)) throw new InquiryError(400, 'invalid_input', `Please check ${key}.`)
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) throw new InquiryError(400, 'invalid_input', 'Invalid characters.')
    return text
  }
  if (read('website', 200)) throw new InquiryError(400, 'spam', 'Unable to accept this submission.')
  const name = read('name', 120, true)
  const contact = read('contact', 254, true)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) && !(/^\+?[\d ()-]{7,25}$/.test(contact) && /^\d{7,15}$/.test(contact.replace(/\D/g, '')))) throw new InquiryError(400, 'invalid_contact', 'Enter a valid email address or WhatsApp number.')
  const requirements = read('requirements', 6000, true)
  if (requirements.length < 10) throw new InquiryError(400, 'invalid_requirements', 'Please describe your requirements in at least 10 characters.')
  if (input.privacy !== 'accepted') throw new InquiryError(400, 'privacy_required', 'Please acknowledge the privacy notice.')
  const kind = read('kind', 20) || 'quote'
  if (!['quote', 'swatches', 'sample', 'catalog'].includes(kind)) throw new InquiryError(400, 'invalid_input', 'Invalid request type.')
  const campaign: Record<string, string> = {}
  // Deliberately allow only approved campaign labels: arbitrary UTM values can contain personal data.
  const approved = new Set(['google', 'bing', 'facebook', 'instagram', 'linkedin', 'organic', 'cpc', 'social', 'email', 'referral'])
  for (const key of ['utm_source', 'utm_medium']) {
    const value = read(key, 80).toLowerCase()
    if (approved.has(value)) campaign[key] = value
  }
  return { name, contact, requirements, kind: kind as Inquiry['kind'], product: read('product', 160), company: read('company', 160), country: read('country', 100), thickness: read('thickness', 100), weight: read('weight', 100), color: read('color', 160), backing: read('backing', 160), quantity: read('quantity', 160), source: safePath(input.source), entry: safePath(input.entry), campaign, consentVersion: '2026-12-10' }
}

export function validateFileHeader(bytes: Uint8Array, type: string) {
  const png = bytes.length >= 8 && [137,80,78,71,13,10,26,10].every((v, i) => bytes[i] === v)
  const jpeg = bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
  const webp = bytes.length >= 12 && String.fromCharCode(...bytes.slice(0,4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8,12)) === 'WEBP'
  if (!((type === 'image/png' && png) || (type === 'image/jpeg' && jpeg) || (type === 'image/webp' && webp))) throw new InquiryError(400, 'invalid_file', 'Only genuine JPEG, PNG and WebP photos are accepted.')
}

export function csvCell(value: unknown) {
  let text = typeof value === 'object' ? JSON.stringify(value) : String(value ?? '')
  if (/^[\s]*[=+@\-\t\r]/.test(text)) text = "'" + text
  return '"' + text.replaceAll('"', '""') + '"'
}

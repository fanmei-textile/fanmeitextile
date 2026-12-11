type InquiryEdgeContext = {
  ip: string
  next(request?: Request): Promise<Response>
}

declare const Netlify: {
  env: { get(name: string): string | undefined }
}

const encoder = new TextEncoder()

export const config = { path: '/api/inquiries' }

export default async function signInquiryClient(request: Request, context: InquiryEdgeContext) {
  if (request.method !== 'POST') return context.next()
  const salt = Netlify.env.get('INQUIRY_IP_SALT')
  if (!salt || !context.ip) {
    return Response.json({ error: 'unavailable', message: 'Online inquiries are temporarily unavailable.' }, { status: 503 })
  }

  const key = await crypto.subtle.importKey('raw', encoder.encode(salt), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const digest = async (value: string) => {
    const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(value))
    return Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, '0')).join('')
  }
  const bucket = await digest(context.ip)
  const headers = new Headers(request.headers)
  headers.set('x-fanmei-client-bucket', bucket)
  headers.set('x-fanmei-client-proof', await digest(`netlify-inquiry:${bucket}`))
  return context.next(new Request(request, { headers }))
}

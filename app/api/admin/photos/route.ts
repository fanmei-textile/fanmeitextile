import { authorizeAdmin, failure, rpc } from '@/lib/inquiry-server'
import { InquiryError } from '@/lib/inquiry-validation'
export const runtime = 'nodejs'
export async function GET(request: Request) {
  try {
    authorizeAdmin(request)
    const url = new URL(request.url), id = url.searchParams.get('id') || '', index = Number(url.searchParams.get('index') || NaN)
    if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id) || !Number.isInteger(index) || index < 0 || index > 2) throw new InquiryError(400, 'invalid_input', 'Invalid reference.')
    const photo = await rpc<{ data: string } | null>('get_inquiry_photo', { p_id: id, p_index: index })
    if (!photo) throw new InquiryError(404, 'not_found', 'Photo not found.')
    return new Response(Buffer.from(photo.data, 'base64'), { headers: { 'Content-Type': 'image/jpeg', 'Content-Disposition': 'attachment; filename="reference.jpg"', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })
  } catch (error) { return failure(error) }
}

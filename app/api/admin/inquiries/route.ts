import { authorizeAdmin, failure, rpc } from '@/lib/inquiry-server'
import { csvCell } from '@/lib/inquiry-validation'
export const runtime = 'nodejs'
export async function GET(request: Request) {
  try {
    authorizeAdmin(request)
    const url = new URL(request.url)
    const offset = Math.floor(Math.max(0, Math.min(1_000_000, Number(url.searchParams.get('offset')) || 0)))
    const records = await rpc<Record<string, unknown>[]>('list_inquiries', { p_offset: offset })
    const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
    if (url.searchParams.get('format') === 'csv') {
      const keys = ['id', 'created_at', 'notification_status', 'payload', 'photo_count']
      return new Response('\ufeff' + [keys.join(','), ...records.map(r => keys.map(k => csvCell(r[k])).join(','))].join('\r\n'), { headers: { ...headers, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="fanmei-inquiries.csv"' } })
    }
    return Response.json({ records, nextOffset: records.length === 100 ? offset + 100 : null }, { headers })
  } catch (error) { return failure(error) }
}

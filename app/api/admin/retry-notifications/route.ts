import { authorizeAdmin, authorizeSchedule, deliverNotification, failure } from '@/lib/inquiry-server'
export const runtime = 'nodejs'
export const maxDuration = 60
export async function POST(request: Request) {
  try { authorizeAdmin(request); return Response.json({ notification: await deliverNotification() }, { headers: { 'Cache-Control': 'no-store' } }) }
  catch (error) { return failure(error) }
}

export async function GET(request: Request) {
  try {
    authorizeSchedule(request)
    return Response.json({ notification: await deliverNotification() }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) { return failure(error) }
}

// Next otherwise invokes GET for a HEAD probe.
export function HEAD() {
  return new Response(null, { status: 405, headers: { Allow: 'GET, POST', 'Cache-Control': 'no-store' } })
}

import { authorizeAdmin, deliverNotification, failure } from '@/lib/inquiry-server'
export const runtime = 'nodejs'
export const maxDuration = 60
export async function POST(request: Request) {
  try { authorizeAdmin(request); return Response.json({ notification: await deliverNotification() }, { headers: { 'Cache-Control': 'no-store' } }) }
  catch (error) { return failure(error) }
}

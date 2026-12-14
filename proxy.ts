import { type NextRequest, NextResponse } from 'next/server'
import { canonicalHost, deployment, hostPolicy } from './lib/deployment'

function unavailable() {
  return new NextResponse('Site configuration unavailable', { status: 503, headers: {
    'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow',
  } })
}

export function proxy(request: NextRequest) {
  let policy
  // next start can reconstruct nextUrl using its internal bind address.
  // Match the HTTP authority only. Never use it to construct a redirect URL.
  const host = (request.headers.get('host') || request.nextUrl.hostname).toLowerCase().replace(/:\d+$/, '')
  try { policy = hostPolicy(deployment().mode, host) }
  catch { return unavailable() }
  if (policy === 'invalid') {
    console.error('[Fanmei configuration] public domain on non-production deployment')
    return unavailable()
  }
  if (policy === 'redirect' && ['GET', 'HEAD'].includes(request.method)) {
    const destination = new URL('https://' + canonicalHost)
    destination.pathname = request.nextUrl.pathname
    destination.search = request.nextUrl.search
    return NextResponse.redirect(destination, 308)
  }
  if (policy === 'redirect') return unavailable()
  const response = NextResponse.next()
  if (policy === 'noindex') {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  }
  return response
}
export const config = { matcher: ['/((?!_next/static|_next/image).*)'] }

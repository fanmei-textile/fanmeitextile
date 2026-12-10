import { type NextRequest, NextResponse } from 'next/server'

const canonicalHost = 'www.fanmeitextile.com'
const productionAliases = new Set(['fanmeitextile.com', 'fanmeitextile.vercel.app', 'fanmei-textile.vercel.app'])

export function proxy(request: NextRequest) {
  const host = request.nextUrl.hostname
  if (process.env.VERCEL_ENV === 'production' && productionAliases.has(host)) {
    const destination = new URL(request.nextUrl.pathname + request.nextUrl.search, 'https://' + canonicalHost)
    // Construct the path on the known host. Never redirect to a user-controlled host.
    destination.hostname = canonicalHost
    destination.protocol = 'https:'
    destination.port = ''
    return NextResponse.redirect(destination, 308)
  }
  const response = NextResponse.next()
  if (process.env.VERCEL_ENV === 'preview' || (process.env.VERCEL_ENV === 'production' && host !== canonicalHost)) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  }
  return response
}
export const config = { matcher: ['/((?!_next/static|_next/image).*)'] }

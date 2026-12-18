import type { NextConfig } from 'next'
import { resolveDeployment } from './lib/deployment'

const nextConfig: NextConfig = {
  env: { FANMEI_BUILD_TARGET: resolveDeployment(process.env).target },
  agentRules: false,
  poweredByHeader: false,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      ],
    }]
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig

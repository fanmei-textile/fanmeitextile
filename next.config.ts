import type { NextConfig } from 'next'
import { resolveDeployment } from './lib/deployment'

const nextConfig: NextConfig = {
  env: { FANMEI_BUILD_TARGET: resolveDeployment(process.env).target },
  agentRules: false,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig

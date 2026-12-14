export const canonicalHost = 'www.fanmeitextile.com'
type Env = Record<string, string | undefined>
type Stage = 'production' | 'preview' | 'development'

export function configError(reason: string): never {
  console.error('[Fanmei configuration]', reason)
  throw new Error('Invalid deployment configuration: ' + reason)
}

function stage(value: string): Stage {
  if (value === 'production' || value === 'preview' || value === 'development') return value
  return configError('unknown deployment stage')
}

// Next embeds only a non-secret target marker. Standalone scheduled functions
// use SITE_NAME and function-scoped FANMEI_ENV, never a presumed build CONTEXT.
export function resolveDeployment(env: Env, built?: string) {
  const netlify = Boolean(env.NETLIFY || env.CONTEXT || env.SITE_NAME || env.SITE_ID)
  const platform = netlify ? 'netlify' : env.VERCEL || env.VERCEL_ENV ? 'vercel' : 'local'
  if (netlify && env.VERCEL) configError('conflicting hosting platforms')
  const configured = env.FANMEI_ENV === undefined ? undefined : stage(env.FANMEI_ENV)
  let mode: Stage
  if (netlify) {
    const privateSite = env.SITE_NAME === 'fanmei-textile-phase3-test'
    switch (env.CONTEXT) {
      case 'production': mode = privateSite ? 'preview' : 'production'; break
      case 'deploy-preview':
      case 'branch-deploy': mode = 'preview'; break
      case 'dev': mode = 'development'; break
      case undefined:
        if (privateSite) mode = 'preview'
        else if (configured) mode = configured
        else return configError('Netlify function needs FANMEI_ENV')
        break
      default: return configError('unknown Netlify CONTEXT')
    }
    if (env.VERCEL_ENV && env.VERCEL_ENV !== mode) configError('conflicting legacy VERCEL_ENV')
    if (mode === 'production' && configured !== mode) configError('confirm Netlify production with FANMEI_ENV')
  } else if (platform === 'vercel') {
    mode = stage(env.VERCEL_ENV ?? '')
  } else {
    mode = 'development'
  }
  if (configured && configured !== mode) configError('FANMEI_ENV conflicts with deployment')
  const target = platform + '/' + mode
  if (built !== undefined && built !== target) configError('build and runtime mismatch')
  if (mode === 'production' && env.INQUIRY_TEST_RECIPIENT) configError('test recipient in production')
  return { mode, platform, target }
}

export function deployment() {
  return resolveDeployment(process.env, process.env.FANMEI_BUILD_TARGET)
}

export function hostPolicy(mode: Stage, host: string) {
  if (mode !== 'production') return host === canonicalHost || host === 'fanmeitextile.com' ? 'invalid' : 'noindex'
  if (host === canonicalHost) return 'index'
  if (host === 'fanmeitextile.com' || host.endsWith('.netlify.app') || host.endsWith('.vercel.app')) return 'redirect'
  return 'noindex'
}

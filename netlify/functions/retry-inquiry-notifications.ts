import { deliverNotification } from '../../lib/inquiry-server'
import { configError, deployment } from '../../lib/deployment'

export const config = { schedule: '*/5 * * * *' }

export default async function retryInquiryNotifications() {
  if (deployment().mode !== 'production') return
  if (process.env.INQUIRY_NETLIFY_RETRY !== 'true') configError('scheduled retry disabled in production')
  const status = await deliverNotification()
  console.info('Fanmei inquiry notification run', { status })
}

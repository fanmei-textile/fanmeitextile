import { deliverNotification } from '../../lib/inquiry-server'

export const config = { schedule: '*/5 * * * *' }

export default async function retryInquiryNotifications() {
  if (process.env.INQUIRY_NETLIFY_RETRY !== 'true') return
  const status = await deliverNotification()
  console.info('Fanmei inquiry notification run', { status })
}

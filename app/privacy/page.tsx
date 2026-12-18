import { pageMetadata } from '@/lib/metadata'
import type { Metadata } from 'next'
import { site } from '@/lib/site'

export const metadata: Metadata = pageMetadata({ title: 'Privacy Notice', description: 'How Fanmei Textile handles inquiries, contact information, reference photos and analytics consent.', alternates:{ canonical:'/privacy' } })
export default function PrivacyPage() {
  return <main id="main-content" className="section container"><div className="section-heading">
    <h1>Privacy Notice</h1>
    <p>Fanmei Textile uses information you provide to reply to your request, recommend a construction, arrange samples and prepare a quotation.</p>
    <h2>Information we use</h2>
    <p>We store the contact details and product requirements you submit, any optional purchasing details and reference photos, and limited information about the page or campaign that brought you here. A keyed identifier derived from your network address helps limit repeated submissions.</p>
    <h2>Who can access it</h2>
    <p>Authorized staff handle inquiries. Our hosting, database, anti-spam and email providers process the information needed to operate the form and notify the sales team. Reference photos are available only to authorized staff. If you choose to contact us through WhatsApp or email, that service handles the conversation under its own terms.</p>
    <h2>Optional analytics</h2>
    <p>If you allow analytics, we use Google Analytics to count actions such as catalog downloads and successful inquiry submissions. We do not send your inquiry text, contact information or photos to Google Analytics. You can change your choice in the footer.</p>
    <h2>Privacy requests</h2>
    <p>For questions about retention, access, correction or deletion, contact <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
  </div></main>
}

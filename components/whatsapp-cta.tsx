import { defaultWhatsAppMessage, whatsappUrl } from '@/lib/site'

export function WhatsAppCta() {
  return (
    <a
      className="whatsapp-float"
      href={whatsappUrl(defaultWhatsAppMessage)}
      target="_blank"
      rel="noreferrer"
      aria-label="WA WhatsApp – Chat with Fanmei Textile"
    >
      <span aria-hidden="true">WA</span>
      <strong>WhatsApp</strong>
    </a>
  )
}

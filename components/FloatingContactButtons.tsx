'use client'
import { useCity } from './CityProvider'

export default function FloatingContactButtons() {
  const { selectedCity } = useCity()

  // Location model stores phone/whatsapp at top level
  const rawPhone = selectedCity?.phone || selectedCity?.officeLocation?.phone || '+923204813073'
  const rawWhatsapp = selectedCity?.whatsapp || selectedCity?.officeLocation?.whatsapp || '923204813073'

  const whatsappDigits = String(rawWhatsapp).replace(/\D/g, '')
  const phoneDigits = String(rawPhone).replace(/\D/g, '')

  return (
    <div className="floating-contact">
      <a href={`https://wa.me/${whatsappDigits}`} target="_blank" rel="noreferrer" className="bg-green-500 text-white px-4 py-3 rounded-full shadow-lg inline-flex items-center gap-2 hover:shadow-xl transition-shadow">
        <span aria-hidden>💬</span><span className="sr-only">WhatsApp</span>
      </a>
      <a href={`tel:${phoneDigits.startsWith('+') ? phoneDigits : `+${phoneDigits}`}`} className="bg-blue-600 text-white px-4 py-3 rounded-full shadow-lg inline-flex items-center gap-2 hover:shadow-xl transition-shadow">
        <span aria-hidden>📞</span><span className="sr-only">Call</span>
      </a>
    </div>
  )
}
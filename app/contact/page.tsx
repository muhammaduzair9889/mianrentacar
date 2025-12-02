'use client'
import { useForm } from 'react-hook-form'
import { useState } from 'react'

export default function ContactPage() {
  const { register, handleSubmit, reset } = useForm()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const onSubmit = async (data: any) => {
    setLoading(true)
    setMessage(null)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(data)
      })
      const json = await res.json()
      if (res.ok) {
        setMessage('Message sent — we will contact you soon.')
        reset()
      } else {
        setMessage(json?.message || 'Failed to send message')
      }
    } catch (err) {
      setMessage('Network error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold">Contact</h1>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <div className="p-4 border rounded bg-white">
            <div className="flex flex-col gap-3">
              <a href="tel:+9230000000" className="px-4 py-2 bg-blue-600 text-white rounded inline-block">Call +92 300 0000000</a>
              <a href="https://wa.me/923000000000" target="_blank" rel="noreferrer" className="px-4 py-2 bg-green-500 text-white rounded inline-block">WhatsApp</a>
              <a href="mailto:info@mainrentacars.example" className="px-4 py-2 bg-slate-100 inline-block rounded">Email</a>

              <div className="mt-4 flex gap-3">
                <a href="https://instagram.com" target="_blank" rel="noreferrer" className="text-pink-600">Instagram</a>
                <a href="https://facebook.com" target="_blank" rel="noreferrer" className="text-blue-600">Facebook</a>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <iframe
              title="Office location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.019821325327!2d144.9556513156165!3d-37.81720997975166!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6ad65d43e5f25bdb%3A0x8f7a8f4a6f6bd6a0!2sFederation%20Square!5e0!3m2!1sen!2sus!4v1690000000000"
              width="100%"
              height="250"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
            />
          </div>
        </div>

        <div>
          <form onSubmit={handleSubmit(onSubmit)} className="p-4 border rounded bg-white space-y-3">
            <input {...register('name')} placeholder="Name" className="w-full p-3 border rounded" />
            <input {...register('email')} placeholder="Email" className="w-full p-3 border rounded" />
            <input {...register('phone')} placeholder="Phone (optional)" className="w-full p-3 border rounded" />
            <textarea {...register('message')} placeholder="Message" className="w-full p-3 border rounded" />
            <button type="submit" disabled={loading} className="bg-brand-accent text-white px-4 py-2 rounded">{loading ? 'Sending...' : 'Send Message'}</button>
            {message && <div className="text-sm text-slate-700 mt-2">{message}</div>}
          </form>
        </div>
      </div>
    </div>
  )
}
'use client'

import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { useCity } from '../../components/CityProvider'

interface ContactFormData {
  name: string
  email: string
  phone: string
  message: string
  subject: string
}

export default function ContactPage() {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ContactFormData>()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  const { selectedCity, cities, setSelectedCity } = useCity()
  const locations = cities || []

  const onSubmit = async (data: ContactFormData) => {
    setLoading(true)
    setMessage(null)
    
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      const json = await res.json()
      
      if (res.ok) {
        const whatsappMessage = encodeURIComponent(
          `🚗 *New Contact Form Submission* 🚗\n\n` +
          `📋 *Name:* ${data.name}\n` +
          `📧 *Email:* ${data.email}\n` +
          `📱 *Phone:* ${data.phone || 'Not provided'}\n` +
          `📝 *Subject:* ${data.subject}\n\n` +
          `💬 *Message:*\n${data.message}\n\n` +
          `📅 *Submitted on:* ${new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })}`
        )
        
        const whatsappNumber = '923204813073'
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`
        
        window.open(whatsappUrl, '_blank')
        
        setMessage({
          text: 'Message sent successfully! Opening WhatsApp...',
          type: 'success'
        })
        reset()
      } else {
        setMessage({
          text: json?.message || 'Failed to send message. Please try again.',
          type: 'error'
        })
      }
    } catch (err) {
      setMessage({
        text: 'Network error. Please check your connection and try again.',
        type: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 to-cyan-600 text-white pt-16 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl font-bold mb-4">Get in Touch</h1>
            <p className="text-xl text-blue-100">We're here to help. Contact us anytime.</p>
          </div>
        </div>
      </div>

      {/* Contact Form & Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div className="bg-gray-50 rounded-xl p-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-900">Send us a Message</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  {...register('name', { required: 'Name is required' })}
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Your name"
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  {...register('email', { required: 'Email is required' })}
                  type="email"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="your@email.com"
                />
                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                <input
                  {...register('phone')}
                  type="tel"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+92 300 1234567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <input
                  {...register('subject', { required: 'Subject is required' })}
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="What is this about?"
                />
                {errors.subject && <p className="text-red-500 text-sm mt-1">{errors.subject.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                <textarea
                  {...register('message', { required: 'Message is required' })}
                  rows={5}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Tell us more..."
                />
                {errors.message && <p className="text-red-500 text-sm mt-1">{errors.message.message}</p>}
              </div>

              {message && (
                <div className={`p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                  {message.text}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold mb-6 text-gray-900">Contact Information</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900">Phone</h3>
                  <a href="tel:+923204813073" className="text-blue-600 hover:underline">
                    +92 320 4813073
                  </a>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">Email</h3>
                  <a href="mailto:muhammaduzair9889@gmail.com" className="text-blue-600 hover:underline">
                    muhammaduzair9889@gmail.com
                  </a>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">WhatsApp</h3>
                  <a href="https://wa.me/923204813073" target="_blank" rel="noopener noreferrer" className="text-green-600 hover:underline">
                    Start Chat
                  </a>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">Office Location</h3>
                  <p className="text-gray-600">Dilsshad Street, Daroghe Wala, Lahore</p>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">Business Hours</h3>
                  <p className="text-gray-600">Mon-Sun: 8:00 AM - 11:00 PM</p>
                </div>
              </div>
            </div>

            {/* Multi-City Offices */}
            {locations.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-4 text-gray-900">Our Offices</h2>
                <div className="space-y-2">
                  {locations.map((loc: any) => (
                    <button
                      key={loc._id}
                      onClick={() => setSelectedCity(loc.city || loc.name)}
                      className={`w-full p-3 rounded-lg text-left transition ${
                        selectedCity?._id === loc._id
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <h4 className="font-semibold">{loc.city || loc.name}</h4>
                      {loc.address && <p className="text-sm opacity-75">{loc.address}</p>}
                    </button>
                  ))}
                </div>

                {selectedCity && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h3 className="font-semibold text-gray-900 mb-2">{selectedCity.city}</h3>
                    {selectedCity.address && <p className="text-sm text-gray-700">{selectedCity.address}</p>}
                    {selectedCity.phone && (
                      <a href={`tel:${selectedCity.phone}`} className="block text-sm text-blue-600 hover:underline mt-1">
                        {selectedCity.phone}
                      </a>
                    )}
                    {selectedCity.whatsapp && (
                      <a href={`https://wa.me/${selectedCity.whatsapp}`} target="_blank" rel="noopener noreferrer" className="block text-sm text-green-600 hover:underline mt-1">
                        WhatsApp: {selectedCity.whatsapp}
                      </a>
                    )}
                    {selectedCity.googleMapsUrl && (
                      <a href={selectedCity.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="block text-sm text-blue-600 hover:underline mt-2">
                        Get Directions →
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Map Section */}
        {selectedCity && selectedCity.coordinates?.latitude && selectedCity.coordinates?.longitude && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold mb-6 text-gray-900">Location Map</h2>
            <div className="rounded-xl overflow-hidden shadow-lg border border-gray-200">
              <iframe
                title={`${selectedCity.city} Map`}
                width="100%"
                height="500"
                frameBorder="0"
                style={{ border: 0 }}
                src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyA-b0Zu1KlROyLfnXjYY-A6EvNhf6KhSyY&q=${selectedCity.coordinates.latitude},${selectedCity.coordinates.longitude}&zoom=15`}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

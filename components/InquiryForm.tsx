'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface InquiryFormProps {
  vehicleId?: string
  defaultCityId?: string
}

interface LocationOption {
  _id: string
  city: string
  name?: string
}

export default function InquiryForm({ vehicleId, defaultCityId }: InquiryFormProps) {
  const [loading, setLoading] = useState(false)
  const [locations, setLocations] = useState<LocationOption[]>([])
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    cityId: defaultCityId || '',
    pickupDate: '',
    message: ''
  })
  const [status, setStatus] = useState<string>('')

  useEffect(() => {
    fetch('/api/locations')
      .then(res => res.json())
      .then(json => setLocations(json.data || []))
      .catch(() => setLocations([]))
  }, [])

  const handleChange = (key: string, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setStatus('')
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, vehicleId })
      })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.message || 'Failed to submit inquiry')
      setStatus('We received your request. Our team will contact you shortly.')
      setForm({ name: '', phone: '', email: '', cityId: defaultCityId || '', pickupDate: '', message: '' })
    } catch (err: any) {
      setStatus(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">📨</div>
        <div>
          <div className="text-sm text-gray-500">Quick Inquiry</div>
          <h3 className="text-lg font-semibold text-gray-900">Request a Call Back</h3>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="text-sm text-gray-700">Full Name</label>
          <input
            required
            value={form.name}
            onChange={e => handleChange('name', e.target.value)}
            className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            placeholder="John Doe"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-gray-700">Phone</label>
            <input
              required
              value={form.phone}
              onChange={e => handleChange('phone', e.target.value)}
              className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              placeholder="03xx-xxxxxxx"
            />
          </div>
          <div>
            <label className="text-sm text-gray-700">Email (optional)</label>
            <input
              type="email"
              value={form.email}
              onChange={e => handleChange('email', e.target.value)}
              className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              placeholder="you@example.com"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-gray-700">City / Branch</label>
            <select
              value={form.cityId}
              onChange={e => handleChange('cityId', e.target.value)}
              className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select city</option>
              {locations.map(loc => (
                <option key={loc._id} value={loc._id}>{loc.city || loc.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-700">Pickup Date</label>
            <input
              type="date"
              value={form.pickupDate}
              onChange={e => handleChange('pickupDate', e.target.value)}
              className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div>
          <label className="text-sm text-gray-700">Message</label>
          <textarea
            rows={3}
            value={form.message}
            onChange={e => handleChange('message', e.target.value)}
            className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            placeholder="Share your pickup location, timing, or questions"
          />
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          disabled={loading}
          type="submit"
          className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold py-2.5 rounded-lg shadow hover:shadow-lg disabled:opacity-60"
        >
          {loading ? 'Sending...' : 'Send Inquiry'}
        </motion.button>

        {status && <p className="text-sm text-blue-600 mt-2">{status}</p>}
      </form>
    </div>
  )
}

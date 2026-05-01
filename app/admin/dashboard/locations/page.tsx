'use client'
import { useEffect, useState } from 'react'
import ProtectedAdmin from '../../../../components/ProtectedAdmin'
import { MapPin, Phone, Plus, Trash, CheckCircle, XCircle } from 'lucide-react'

export default function LocationsPage() {
  const [locations, setLocations] = useState<any[]>([])
  const [form, setForm] = useState<any>({ name: '', city: '', phone: '', whatsapp: '', googleMapsUrl: '', address: '', email: '', isActive: true })
  const [loading, setLoading] = useState(false)

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/locations')
      const json = await res.json()
      if (json.success) setLocations(json.data || [])
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (key: string, value: any) => setForm((p: any) => ({ ...p, [key]: value }))

  async function save(e: any) {
    e.preventDefault()
    setLoading(true)
    const method = form._id ? 'PUT' : 'POST'
    const url = form._id ? `/api/admin/locations/${form._id}` : '/api/admin/locations'
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    setForm({ name: '', city: '', phone: '', whatsapp: '', googleMapsUrl: '', address: '', email: '', isActive: true })
    load()
  }

  async function remove(id: string) {
    if (!confirm('Delete this location?')) return
    await fetch(`/api/admin/locations/${id}`, { method: 'DELETE' })
    load()
  }

  return (
    <ProtectedAdmin>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center gap-2 mb-6">
          <MapPin className="w-6 h-6 text-blue-600" />
          <h1 className="text-2xl font-bold">Office Locations</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={save} className="bg-white border rounded-xl p-4 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">{form._id ? '✏️' : '➕'}</div>
              <div>
                <div className="text-sm text-gray-500">{form._id ? 'Update' : 'Add'} location</div>
                <div className="font-semibold">Branch details</div>
              </div>
            </div>
            <input required value={form.name} onChange={e => handleChange('name', e.target.value)} placeholder="Branch name" className="w-full border rounded-lg px-3 py-2" />
            <input required value={form.city} onChange={e => handleChange('city', e.target.value)} placeholder="City" className="w-full border rounded-lg px-3 py-2" />
            <input value={form.address} onChange={e => handleChange('address', e.target.value)} placeholder="Address" className="w-full border rounded-lg px-3 py-2" />
            <div className="grid grid-cols-2 gap-3">
              <input value={form.phone} onChange={e => handleChange('phone', e.target.value)} placeholder="Phone" className="w-full border rounded-lg px-3 py-2" />
              <input value={form.whatsapp} onChange={e => handleChange('whatsapp', e.target.value)} placeholder="WhatsApp" className="w-full border rounded-lg px-3 py-2" />
            </div>
            <input value={form.email} onChange={e => handleChange('email', e.target.value)} placeholder="Email" className="w-full border rounded-lg px-3 py-2" />
            <input value={form.googleMapsUrl} onChange={e => handleChange('googleMapsUrl', e.target.value)} placeholder="Google Maps link" className="w-full border rounded-lg px-3 py-2" />
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={form.isActive} onChange={e => handleChange('isActive', e.target.checked)} /> Active
            </label>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white rounded-lg py-2 font-semibold disabled:opacity-60">
              {loading ? 'Saving...' : form._id ? 'Update Location' : 'Add Location'}
            </button>
          </form>

          <div className="space-y-3">
            {locations.map(loc => (
              <div key={loc._id} className="border rounded-xl p-4 bg-white shadow-sm flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-gray-900">{loc.name} — {loc.city}</div>
                  {loc.address && <div className="text-sm text-gray-500">{loc.address}</div>}
                  <div className="text-xs text-gray-500 flex gap-2 mt-1">
                    {loc.phone && <span className="flex items-center gap-1"><Phone className="w-4 h-4" />{loc.phone}</span>}
                    {loc.whatsapp && <span className="flex items-center gap-1 text-green-600">WhatsApp {loc.whatsapp}</span>}
                  </div>
                  {loc.googleMapsUrl && <a className="text-blue-600 text-sm" href={loc.googleMapsUrl} target="_blank" rel="noreferrer">View on Maps</a>}
                  <div className="mt-1 text-xs flex items-center gap-1">
                    {loc.isActive ? <CheckCircle className="w-4 h-4 text-green-600" /> : <XCircle className="w-4 h-4 text-red-500" />}
                    <span className="text-gray-600">{loc.isActive ? 'Active' : 'Inactive'}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => setForm(loc)} className="px-3 py-1 border rounded-lg text-sm">Edit</button>
                  <button onClick={() => remove(loc._id)} className="px-3 py-1 border rounded-lg text-sm text-red-600 flex items-center gap-1"><Trash className="w-4 h-4" />Delete</button>
                </div>
              </div>
            ))}
            {locations.length === 0 && !loading && <div className="text-sm text-gray-500">No locations yet.</div>}
          </div>
        </div>
      </div>
    </ProtectedAdmin>
  )
}

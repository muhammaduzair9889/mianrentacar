'use client'
import { useEffect, useState } from 'react'
import ProtectedAdmin from '../../../../components/ProtectedAdmin'

const DURATION_UNITS = ['hours', 'days', 'weeks']

function AdminBookingsContent() {
  const [bookings, setBookings] = useState<any[]>([])
  const [vehicles, setVehicles] = useState<any[]>([])
  const [form, setForm] = useState<any>({ vehicleId: '', name: '', email: '', phone: '', startDate: '', endDate: '', durationAmount: '', durationUnit: 'days', profit: '', totalPrice: '', adminNote: '' })

  useEffect(() => { load() }, [])
  useEffect(() => { loadVehicles() }, [])

  async function load() {
    const res = await fetch('/api/admin/bookings')
    const json = await res.json()
    setBookings(json.data || [])
  }

  async function loadVehicles() {
    try {
      const res = await fetch('/api/cars')
      const json = await res.json()
      setVehicles(json.data || [])
    } catch (err) {
      // ignore
    }
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/bookings/${id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ status }) })
    load()
  }

  function handleFormChange(key: string, value: any) {
    setForm((p: any) => ({ ...p, [key]: value }))
  }

  async function submitManualBooking(e: any) {
    e.preventDefault()
    const payload: any = { ...form }
    if (!payload.totalPrice) delete payload.totalPrice
    const res = await fetch('/api/admin/bookings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) })
    const json = await res.json()
    if (res.ok && json.success) {
      alert('Booking added')
      setForm({ vehicleId: '', name: '', email: '', phone: '', startDate: '', endDate: '', durationAmount: '', durationUnit: 'days', profit: '', totalPrice: '', adminNote: '' })
      load()
    } else {
      alert(json.message || 'Failed')
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Bookings Management</h1>
        <a href="/admin/dashboard" className="text-slate-600 hover:text-slate-900">← Back</a>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3">
        <div className="p-4 border rounded bg-white">
          <h2 className="font-semibold mb-2">Add Manual Booking</h2>
          <form onSubmit={submitManualBooking} className="grid md:grid-cols-3 gap-2">
            <select value={form.vehicleId} onChange={(e) => handleFormChange('vehicleId', e.target.value)} className="p-2 border rounded">
              <option value="">Select vehicle</option>
              {vehicles.map(v => <option key={v._id} value={v._id}>{v.name || `${v.make} ${v.model}`}</option>)}
            </select>
            <input value={form.name} onChange={(e) => handleFormChange('name', e.target.value)} placeholder="Customer name" className="p-2 border rounded" />
            <input value={form.email} onChange={(e) => handleFormChange('email', e.target.value)} placeholder="Email" className="p-2 border rounded" />

            <input value={form.phone} onChange={(e) => handleFormChange('phone', e.target.value)} placeholder="Phone" className="p-2 border rounded" />
            <input value={form.startDate} onChange={(e) => handleFormChange('startDate', e.target.value)} type="date" className="p-2 border rounded" />
            <input value={form.endDate} onChange={(e) => handleFormChange('endDate', e.target.value)} type="date" className="p-2 border rounded" />

            <input value={form.durationAmount} onChange={(e) => handleFormChange('durationAmount', e.target.value)} placeholder="Duration amount (optional)" className="p-2 border rounded" />
            <select value={form.durationUnit} onChange={(e) => handleFormChange('durationUnit', e.target.value)} className="p-2 border rounded">
              {DURATION_UNITS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
            <input value={form.profit} onChange={(e) => handleFormChange('profit', e.target.value)} placeholder="Profit (optional)" className="p-2 border rounded" type="number" />

            <input value={form.totalPrice} onChange={(e) => handleFormChange('totalPrice', e.target.value)} placeholder="Total price (optional)" className="p-2 border rounded" type="number" />
            <input value={form.adminNote} onChange={(e) => handleFormChange('adminNote', e.target.value)} placeholder="Admin note (optional)" className="p-2 border rounded" />
            <div className="flex gap-2">
              <button type="submit" className="px-3 py-2 bg-emerald-600 text-white rounded">Save Booking</button>
              <button type="button" onClick={() => setForm({ vehicleId: '', name: '', email: '', phone: '', startDate: '', endDate: '', durationAmount: '', durationUnit: 'days', profit: '', totalPrice: '', adminNote: '' })} className="px-3 py-2 border rounded">Reset</button>
            </div>
          </form>
        </div>

        {bookings.map(b => (
          <div key={b._id} className="p-3 border rounded bg-white">
            <div className="flex justify-between items-center">
              <div>
                <div className="font-medium">{b.name} — {b.email}</div>
                <div className="text-sm">{new Date(b.startDate).toLocaleDateString()} → {new Date(b.endDate).toLocaleDateString()}</div>
                <div className="text-xs text-slate-500">{b.durationAmount ? `${b.durationAmount} ${b.durationUnit}` : ''} {b.adminNote ? `· ${b.adminNote}` : ''}</div>
              </div>
              <div>
                <select defaultValue={b.status} onChange={(e) => updateStatus(b._id, e.target.value)} className="p-1 border rounded">
                  <option value="pending">pending</option>
                  <option value="confirmed">confirmed</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>
            </div>
            <div className="mt-2 text-sm text-slate-600">Total: ${b.totalPrice} {b.profit ? <span className="ml-3 text-green-600">Profit: ${b.profit}</span> : null}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AdminBookingsPage() {
  return (
    <ProtectedAdmin>
      <AdminBookingsContent />
    </ProtectedAdmin>
  )
}
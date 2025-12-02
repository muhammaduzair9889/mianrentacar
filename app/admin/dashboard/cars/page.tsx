'use client'
import { useEffect, useState } from 'react'
import CarForm from '../../../../components/admin/CarForm'
import ProtectedAdmin from '../../../../components/ProtectedAdmin'

function AdminCarsContent() {
  const [cars, setCars] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState<any | null>(null)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch('/api/cars')
      const json = await res.json()
      setCars(json.data || [])
    } catch (err) {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleEdit = (car: any) => setEditing(car)
  const handleDeleted = async (id: string) => {
    if (!confirm('Delete this car?')) return
    await fetch(`/api/admin/cars/${id}`, { method: 'DELETE' })
    load()
  }
  const handleSaved = () => { setEditing(null); load() }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Car Management</h1>
        <div>
          <a href="/admin/dashboard" className="mr-3 text-slate-600 hover:text-slate-900">← Back</a>
          <a href="/admin/dashboard/cars/new" className="px-3 py-2 bg-blue-600 text-white rounded">Add New Car</a>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {cars.map(c => (
          <div key={c._id} className="p-3 border rounded bg-white">
            <img src={c.imageUrl || '/placeholder-car.jpg'} alt={c.name} className="h-40 w-full object-cover rounded" />
            <div className="mt-2 font-medium">{c.name}</div>
            <div className="text-sm text-slate-600">${c.pricePerDay}/day</div>
            <div className="mt-2 flex gap-2">
              <button onClick={() => handleEdit(c)} className="px-2 py-1 bg-slate-100 rounded">Edit</button>
              <button onClick={() => handleDeleted(c._id)} className="px-2 py-1 bg-red-100 text-red-600 rounded">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {editing !== null && <div className="mt-6"><CarForm car={editing} onSaved={handleSaved} onCancel={() => setEditing(null)} /></div>}
    </div>
  )
}

export default function AdminCarsPage() {
  return (
    <ProtectedAdmin>
      <AdminCarsContent />
    </ProtectedAdmin>
  )
}
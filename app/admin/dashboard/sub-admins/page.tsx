'use client'
import { useEffect, useState } from 'react'
import ProtectedAdmin from '../../../../components/ProtectedAdmin'
import { Users, Plus, Edit, Trash2, Save } from 'lucide-react'

export default function SubAdminsPage() {
  const [subAdmins, setSubAdmins] = useState<any[]>([])
  const [locations, setLocations] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<any>({
    email: '',
    password: '',
    name: '',
    assignedCities: []
  })

  useEffect(() => {
    loadSubAdmins()
    loadLocations()
  }, [])

  async function loadSubAdmins() {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/sub-admins')
      const json = await res.json()
      if (json.success) setSubAdmins(json.data || [])
    } finally {
      setLoading(false)
    }
  }

  async function loadLocations() {
    try {
      const res = await fetch('/api/locations')
      const json = await res.json()
      setLocations(json.data || [])
    } catch (err) {
      console.error('Error loading locations:', err)
    }
  }

  async function handleSave(e: any) {
    e.preventDefault()
    setLoading(true)
    
    try {
      const method = editingId ? 'PUT' : 'POST'
      const url = editingId ? `/api/admin/sub-admins/${editingId}` : '/api/admin/sub-admins'
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      
      const json = await res.json()
      if (json.success) {
        setForm({ email: '', password: '', name: '', assignedCities: [] })
        setEditingId(null)
        loadSubAdmins()
      } else {
        alert(json.error || 'Error saving sub-admin')
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this sub-admin?')) return
    
    try {
      const res = await fetch(`/api/admin/sub-admins/${id}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) loadSubAdmins()
    } catch (err) {
      alert('Error deleting sub-admin')
    }
  }

  return (
    <ProtectedAdmin allowedRoles={['super-admin', 'admin']}>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center gap-2 mb-6">
          <Users className="w-6 h-6 text-blue-600" />
          <h1 className="text-2xl font-bold">Sub-Admin Management</h1>
        </div>

        {/* Add/Edit Form */}
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h2 className="text-lg font-bold mb-4">{editingId ? 'Edit Sub-Admin' : 'Add New Sub-Admin'}</h2>
          
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                disabled={!!editingId}
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
            </div>

            {!editingId && (
              <div>
                <label className="block text-sm font-medium mb-1">Password *</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Assigned Cities *</label>
              <div className="border rounded-lg p-3 bg-gray-50 max-h-40 overflow-y-auto">
                {locations.map((loc: any) => (
                  <label key={loc._id} className="flex items-center gap-2 mb-2">
                    <input
                      type="checkbox"
                      checked={form.assignedCities.includes(loc.city)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setForm({ ...form, assignedCities: [...form.assignedCities, loc.city] })
                        } else {
                          setForm({ ...form, assignedCities: form.assignedCities.filter((c: string) => c !== loc.city) })
                        }
                      }}
                    />
                    <span className="text-sm">{loc.city}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-2 items-end">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {editingId ? 'Update' : 'Create'} Sub-Admin
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null)
                    setForm({ email: '', password: '', name: '', assignedCities: [] })
                  }}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Sub-Admins List */}
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Email</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Assigned Cities</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {subAdmins.map((admin: any) => (
                  <tr key={admin._id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">{admin.name}</td>
                    <td className="px-4 py-3">{admin.email}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {admin.assignedCities?.map((city: string) => (
                          <span key={city} className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">
                            {city}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        admin.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {admin.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 flex gap-2">
                      <button
                        onClick={() => {
                          setEditingId(admin._id)
                          setForm(admin)
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(admin._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {subAdmins.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No sub-admins created yet
            </div>
          )}
        </div>
      </div>
    </ProtectedAdmin>
  )
}

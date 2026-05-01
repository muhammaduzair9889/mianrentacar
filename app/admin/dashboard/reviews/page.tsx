'use client'
import { useEffect, useState } from 'react'
import ProtectedAdmin from '../../../../components/ProtectedAdmin'

function AdminReviewsContent() {
  const [reviews, setReviews] = useState<any[]>([])

  useEffect(() => { load() }, [])

  async function load() {
    try {
      const res = await fetch('/api/admin/reviews')
      const json = await res.json()
      setReviews(json.data || [])
    } catch (err) {
      // ignore
    }
  }

  async function del(id: string) {
    if (!confirm('Delete this review?')) return
    await fetch(`/api/admin/reviews/${id}`, { method: 'DELETE' })
    load()
  }

  async function toggleApprove(id: string, approve: boolean) {
    await fetch(`/api/admin/reviews/${id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ approved: approve }) })
    load()
  }

  async function toggleFeatured(id: string, featured: boolean) {
    await fetch(`/api/admin/reviews/${id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ featured }) })
    load()
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-4">
        <a href="/admin/dashboard" className="text-slate-600 hover:text-slate-900">← Back</a>
        <h1 className="text-2xl font-semibold">Reviews Management</h1>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3">
        {reviews.map(r => (
          <div key={r._id} className="p-3 border rounded bg-white">
            <div className="flex justify-between items-start">
              <div>
                <div className="font-medium">{r.name} — {r.title}</div>
                <div className="text-sm text-yellow-500">{'★'.repeat(r.rating || 0)}</div>
                {r.comment && <p className="text-sm text-slate-700 mt-2">{r.comment}</p>}
                <div className="text-xs text-slate-500 mt-2">{new Date(r.createdAt).toLocaleString()}</div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <div className="flex gap-2">
                  <button onClick={() => toggleApprove(r._id, !r.approved)} className={`px-2 py-1 rounded ${r.approved ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100'}`}>
                    {r.approved ? 'Approved' : 'Approve'}
                  </button>
                  <button onClick={() => toggleFeatured(r._id, !r.featured)} className={`px-2 py-1 rounded ${r.featured ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100'}`}>
                    {r.featured ? 'Featured' : 'Feature'}
                  </button>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => del(r._id)} className="px-2 py-1 bg-red-100 text-red-600 rounded">Delete</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AdminReviewsPage() {
  return (
    <ProtectedAdmin allowedRoles={['admin']}>
      <AdminReviewsContent />
    </ProtectedAdmin>
  )
}
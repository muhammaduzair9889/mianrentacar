'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import ProtectedAdmin from '../../../components/ProtectedAdmin'

function AdminDashboardContent() {
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    // Attempt to fetch admin stats via admin endpoints
    async function load() {
      try {
        const cars = await fetch('/api/cars').then(r => r.json())
        const reviews = await fetch('/api/reviews').then(r => r.json())
        const bookings = await fetch('/api/admin/bookings').then(r => r.json())
        // bookings is admin-protected; if unauthorized, ignore
        const totalCars = cars?.total ?? (cars?.data?.length ?? 0)
        const totalBookings = bookings?.data?.length ?? 0
        const totalRating = reviews?.data?.reduce((s: number, r: any) => s + (r.rating || 0), 0) || 0
        const totalCustomers = 0 // requires user model; left as 0 for now
        setStats({ totalCars, totalBookings, totalRating, totalCustomers })
      } catch (err) {
        // ignore
      }
    }
    load()
  }, [])

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <div>
          <button onClick={async () => {
            try {
              await fetch('/api/auth/logout', { method: 'POST' })
            } catch (err) {
              // ignore
            }
            window.location.href = '/'
          }} className="px-3 py-2 bg-red-600 text-white rounded">Logout</button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <Link href="/admin/dashboard/cars" className="p-4 border rounded bg-white">Car Management</Link>
        <Link href="/admin/dashboard/reviews" className="p-4 border rounded bg-white">Reviews Management</Link>
        <Link href="/admin/dashboard/bookings" className="p-4 border rounded bg-white">Bookings Management</Link>
        <Link href="/admin/dashboard/stats" className="p-4 border rounded bg-white">Statistics</Link>
      </div>

      <div className="mt-6">
        <h2 className="text-lg">Quick Stats</h2>
        {stats ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div className="p-4 border rounded bg-white">
              <div className="text-sm">Total Cars</div>
              <div className="text-xl font-bold">{stats.totalCars}</div>
            </div>
            <div className="p-4 border rounded bg-white">
              <div className="text-sm">Total Bookings</div>
              <div className="text-xl font-bold">{stats.totalBookings}</div>
            </div>
            <div className="p-4 border rounded bg-white">
              <div className="text-sm">Total Rating</div>
              <div className="text-xl font-bold">{stats.totalRating}</div>
            </div>
            <div className="p-4 border rounded bg-white">
              <div className="text-sm">Total Customers</div>
              <div className="text-xl font-bold">{stats.totalCustomers}</div>
            </div>
          </div>
        ) : <div className="mt-4 text-slate-600">Loading stats...</div>}
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  return (
    <ProtectedAdmin>
      <AdminDashboardContent />
    </ProtectedAdmin>
  )
}
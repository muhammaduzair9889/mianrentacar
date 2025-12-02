'use client'
import { useEffect, useState } from 'react'
import ProtectedAdmin from '../../../../components/ProtectedAdmin'

function formatDate(d: Date) {
  return d.toISOString().slice(0, 10)
}

function generateDays(from: Date, to: Date) {
  const days = []
  const cur = new Date(from)
  while (cur <= to) {
    days.push(new Date(cur))
    cur.setDate(cur.getDate() + 1)
  }
  return days
}

export default function AdminStatsPage() {
  const [from, setFrom] = useState<string>(formatDate(new Date(new Date().setDate(new Date().getDate() - 7))))
  const [to, setTo] = useState<string>(formatDate(new Date()))
  const [bookings, setBookings] = useState<any[]>([])
  const [allBookings, setAllBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => { load() }, [])

  async function load() {
    // Load overall bookings for summary
    setLoading(true)
    try {
      const resAll = await fetch(`/api/admin/bookings`)
      const jsonAll = await resAll.json()
      setAllBookings(jsonAll.data || [])
    } catch (err) {
      // ignore
    } finally {
      setLoading(false)
    }

    // also fetch the default range (from-to)
    await fetchRange()
  }

  async function fetchRange() {
    setLoading(true)
    try {
      const params: string[] = []
      if (from) params.push(`from=${from}`)
      if (to) params.push(`to=${to}`)
      const url = `/api/admin/bookings${params.length ? `?${params.join('&')}` : ''}`
      const res = await fetch(url)
      const json = await res.json()
      setBookings(json.data || [])
    } catch (err) {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  // group bookings by day and compute totals for the current filtered bookings
  // determine effective range: if user cleared inputs (show all), derive from bookings
  const rangeFrom = from ? new Date(from) : (bookings.length ? new Date(Math.min(...bookings.map(b=>new Date(b.startDate).getTime()))) : new Date())
  const rangeTo = to ? new Date(to) : (bookings.length ? new Date(Math.max(...bookings.map(b=>new Date(b.startDate).getTime()))) : new Date())
  const days = generateDays(rangeFrom, rangeTo)
  const stats = days.map(d => {
    const key = d.toISOString().slice(0, 10)
    const items = bookings.filter(b => new Date(b.startDate).toISOString().slice(0, 10) === key)
    const count = items.length
    const profit = items.reduce((s: number, x: any) => s + (x.profit || 0), 0)
    return { date: key, count, profit, items }
  })

  // overall summary from allBookings
  const overallCount = allBookings.length
  const overallProfit = allBookings.reduce((s: number, x: any) => s + (x.profit || 0), 0)

  const maxCount = Math.max(1, ...stats.map(s => s.count))
  const maxProfit = Math.max(1, ...stats.map(s => s.profit))

  function downloadCSV() {
    const header = ['date,car,name,duration,price,profit']
    const rows: string[] = []
    bookings.forEach(b => {
      const d = new Date(b.startDate).toISOString().slice(0,10)
      const car = (b.vehicleId && (b.vehicleId.name || b.vehicleId)) || ''
      rows.push(`${d},"${car}","${b.name}","${b.durationAmount || ''} ${b.durationUnit || ''}",${b.totalPrice || 0},${b.profit || 0}`)
    })
    const csv = header.concat(rows).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bookings_${from}_to_${to}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  function printView() {
    const w = window.open('', '_blank')
    if (!w) return
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Bookings ${from} to ${to}</title><style>body{font-family:Arial;color:#111}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:6px;text-align:left}th{background:#f4f4f4}</style></head><body><h1>Bookings ${from} to ${to}</h1><table><thead><tr><th>Date</th><th>Car</th><th>Name</th><th>Duration</th><th>Price</th><th>Profit</th></tr></thead><tbody>${bookings.map(b=>`<tr><td>${new Date(b.startDate).toISOString().slice(0,10)}</td><td>${b.vehicleId?.name||b.vehicleId||''}</td><td>${b.name}</td><td>${b.durationAmount||''} ${b.durationUnit||''}</td><td>${b.totalPrice||0}</td><td>${b.profit||0}</td></tr>`).join('')}</tbody></table></body></html>`
    w.document.write(html)
    w.document.close()
    w.print()
  }

  return (
    <ProtectedAdmin>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-4">
          <a href="/admin/dashboard" className="text-slate-600 hover:text-slate-900">← Back</a>
          <h1 className="text-2xl font-semibold">Bookings Statistics</h1>
        </div>

        <div className="p-4 border rounded bg-white">
          <div className="flex gap-2 items-center">
            <label className="text-sm">From</label>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="p-2 border rounded" />
            <label className="text-sm">To</label>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="p-2 border rounded" />
            <button onClick={fetchRange} className="px-3 py-2 bg-slate-800 text-white rounded">Filter</button>
            <button onClick={downloadCSV} className="px-3 py-2 bg-emerald-600 text-white rounded">Download CSV</button>
            <button onClick={printView} className="px-3 py-2 bg-blue-600 text-white rounded">Print / Save PDF</button>
          </div>

            <div className="mt-6">
              <div className="mb-4 flex gap-4 items-center">
                <div className="p-3 border rounded bg-white">
                  <div className="text-sm text-slate-500">Overall Bookings</div>
                  <div className="text-2xl font-bold">{overallCount}</div>
                </div>
                <div className="p-3 border rounded bg-white">
                  <div className="text-sm text-slate-500">Overall Profit</div>
                  <div className="text-2xl font-bold">${overallProfit}</div>
                </div>
                <button onClick={async ()=>{ setFrom(formatDate(new Date(new Date().setDate(new Date().getDate()-7)))); setTo(formatDate(new Date())); await fetchRange() }} className="px-3 py-2 bg-slate-800 text-white rounded">Default 7 days</button>
                <button onClick={async ()=>{ setFrom(''); setTo(''); setBookings(allBookings) }} className="px-3 py-2 bg-gray-200 text-slate-800 rounded">Show All</button>
              </div>
            <h3 className="text-lg font-medium">Daily Rentals (count)</h3>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
              {stats.map(s => (
                <div key={s.date} className="p-3 border rounded bg-white">
                  <div className="text-sm text-slate-500">{s.date}</div>
                  <div className="text-2xl font-bold">{s.count}</div>
                  <div className="h-2 bg-slate-100 rounded mt-2 overflow-hidden">
                    <div style={{ width: `${(s.count / maxCount) * 100}%` }} className="h-2 bg-emerald-500"></div>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="text-lg font-medium mt-6">Daily Profit</h3>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
              {stats.map(s => (
                <div key={s.date} className="p-3 border rounded bg-white">
                  <div className="text-sm text-slate-500">{s.date}</div>
                  <div className="text-2xl font-bold">${s.profit}</div>
                  <div className="h-2 bg-slate-100 rounded mt-2 overflow-hidden">
                    <div style={{ width: `${(s.profit / maxProfit) * 100}%` }} className="h-2 bg-blue-500"></div>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="text-lg font-medium mt-6">Bookings List</h3>
            <div className="mt-3">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="text-left p-2 border">Date</th>
                    <th className="text-left p-2 border">Car</th>
                    <th className="text-left p-2 border">Name</th>
                    <th className="text-left p-2 border">Duration</th>
                    <th className="text-left p-2 border">Price</th>
                    <th className="text-left p-2 border">Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b._id}>
                      <td className="p-2 border">{new Date(b.startDate).toISOString().slice(0,10)}</td>
                      <td className="p-2 border">{b.vehicleId?.name || b.vehicleId}</td>
                      <td className="p-2 border">{b.name}</td>
                      <td className="p-2 border">{b.durationAmount ? `${b.durationAmount} ${b.durationUnit}` : ''}</td>
                      <td className="p-2 border">${b.totalPrice}</td>
                      <td className="p-2 border">${b.profit || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </ProtectedAdmin>
  )
}

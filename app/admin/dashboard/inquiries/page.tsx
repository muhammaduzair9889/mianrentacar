'use client'
import { useEffect, useMemo, useState } from 'react'
import ProtectedAdmin from '../../../../components/ProtectedAdmin'
import { CheckCircle, Filter, Mail, MapPin, Phone, RefreshCw, Search, XCircle, ClipboardList } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import jsPDF from 'jspdf'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'cancelled', label: 'Cancelled' }
]

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF
  }
}

function AdminInquiriesContent() {
  const [inquiries, setInquiries] = useState<any[]>([])
  const [locations, setLocations] = useState<any[]>([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [cityFilter, setCityFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    load()
    loadLocations()
  }, [])

  async function load() {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/inquiries?status=${statusFilter}&cityId=${cityFilter !== 'all' ? cityFilter : ''}`)
      const json = await res.json()
      if (json.success) setInquiries(json.data || [])
    } catch (err) {
      console.error('Failed to load inquiries', err)
    } finally {
      setLoading(false)
    }
  }

  async function loadLocations() {
    try {
      const res = await fetch('/api/admin/locations?active=true')
      const json = await res.json()
      if (json.success) setLocations(json.data || [])
    } catch (err) {
      console.error('Failed to load locations', err)
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status })
      })
      const json = await res.json()
      if (json.success) {
        setInquiries(prev => prev.map(q => q._id === id ? { ...q, status } : q))
      }
    } catch (err) {
      console.error('Failed to update inquiry status', err)
    }
  }

  const filtered = useMemo(() => {
    return (inquiries || []).filter(item => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter
      const matchesCity = cityFilter === 'all' || (item.cityId && item.cityId._id === cityFilter) || item.cityId === cityFilter
      const matchesSearch = !search || `${item.name} ${item.phone} ${item.cityName || ''} ${item.vehicleId?.name || ''}`.toLowerCase().includes(search.toLowerCase())
      return matchesStatus && matchesCity && matchesSearch
    })
  }, [inquiries, statusFilter, cityFilter, search])

  const stats = useMemo(() => {
    return {
      total: inquiries.length,
      new: inquiries.filter(i => i.status === 'new').length,
      contacted: inquiries.filter(i => i.status === 'contacted').length,
      confirmed: inquiries.filter(i => i.status === 'confirmed').length,
      cancelled: inquiries.filter(i => i.status === 'cancelled').length
    }
  }, [inquiries])

  const exportCSV = () => {
    const rows = filtered.map(i => [
      i.name,
      i.phone,
      i.email || '',
      i.cityName || i.cityId?.city || '',
      i.vehicleId?.name || '',
      i.status,
      i.pickupDate ? new Date(i.pickupDate).toISOString().slice(0, 10) : '',
      i.message?.replace(/\n/g, ' ')
    ])
    const header = ['Name', 'Phone', 'Email', 'City', 'Vehicle', 'Status', 'Pickup', 'Message']
    const csv = [header, ...rows].map(r => r.map(v => `"${(v ?? '').toString().replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `inquiries-${new Date().toISOString().slice(0,10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const exportPDF = async () => {
    const doc = new jsPDF('l', 'mm', 'a4')
    doc.setFontSize(14)
    doc.text('Inquiries Report', 14, 18)
    const autoTable = (await import('jspdf-autotable')).default
    const body = filtered.map(i => [
      i.name,
      i.phone,
      i.cityName || i.cityId?.city || '',
      i.vehicleId?.name || '',
      i.status,
      i.pickupDate ? new Date(i.pickupDate).toISOString().slice(0,10) : '',
      i.message || ''
    ])
    autoTable(doc, {
      head: [['Name', 'Phone', 'City', 'Vehicle', 'Status', 'Pickup', 'Message']],
      body,
      startY: 24,
      styles: { fontSize: 8, cellWidth: 'wrap' }
    })
    doc.save(`inquiries-${new Date().toISOString().slice(0,10)}.pdf`)
  }

  return (
    <ProtectedAdmin>
      <div className="min-h-screen bg-white px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <ClipboardList className="w-6 h-6 text-blue-600" /> Inquiries
            </h1>
            <p className="text-sm text-gray-500">Track booking requests and follow-ups</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load} className="flex items-center gap-2 px-3 py-2 border rounded-lg text-sm hover:bg-gray-50">
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
            <button onClick={exportCSV} className="flex items-center gap-2 px-3 py-2 border rounded-lg text-sm hover:bg-gray-50">Export CSV</button>
            <button onClick={exportPDF} className="flex items-center gap-2 px-3 py-2 border rounded-lg text-sm hover:bg-gray-50">Export PDF</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {['total','new','contacted','confirmed','cancelled'].map((key) => (
            <div key={key} className="rounded-xl border bg-white p-4 shadow-sm">
              <div className="text-sm text-gray-500 capitalize">{key}</div>
              <div className="text-2xl font-bold text-gray-900">{(stats as any)[key]}</div>
            </div>
          ))}
        </div>

        <div className="bg-white border rounded-xl shadow-sm p-4 mb-6">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2 px-3 py-2 border rounded-lg">
              <Filter className="w-4 h-4 text-gray-500" />
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="outline-none text-sm">
                {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 border rounded-lg">
              <MapPin className="w-4 h-4 text-gray-500" />
              <select value={cityFilter} onChange={e => setCityFilter(e.target.value)} className="outline-none text-sm">
                <option value="all">All cities</option>
                {locations.map((loc: any) => (
                  <option key={loc._id} value={loc._id}>{loc.city || loc.name}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 border rounded-lg flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-gray-500" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, phone, vehicle" className="w-full outline-none text-sm" />
            </div>
          </div>
        </div>

        <div className="grid gap-3">
          <AnimatePresence>
            {filtered.map(item => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="border rounded-xl p-4 shadow-sm bg-white"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <div className="font-semibold text-gray-900">{item.name}</div>
                    <div className="text-sm text-gray-500 flex items-center gap-2"><Phone className="w-4 h-4" /> {item.phone}</div>
                    {item.email && <div className="text-sm text-gray-500 flex items-center gap-2"><Mail className="w-4 h-4" /> {item.email}</div>}
                    <div className="text-sm text-gray-500 flex items-center gap-2"><MapPin className="w-4 h-4" /> {item.cityName || item.cityId?.city || 'N/A'}</div>
                    {item.vehicleId && <div className="text-sm text-gray-600">Vehicle: {item.vehicleId.name}</div>}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-3 py-1 rounded-full text-xs border bg-gray-50 capitalize">{item.status}</span>
                    <select
                      value={item.status}
                      onChange={e => updateStatus(item._id, e.target.value)}
                      className="border rounded-lg px-2 py-1 text-sm"
                    >
                      {STATUS_OPTIONS.filter(o => o.value !== 'all').map(o => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                {item.message && (
                  <p className="mt-3 text-gray-700 text-sm leading-relaxed">{item.message}</p>
                )}
                {item.pickupDate && (
                  <div className="text-xs text-gray-500 mt-2">Pickup: {new Date(item.pickupDate).toLocaleDateString()}</div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {!loading && filtered.length === 0 && (
            <div className="text-center text-gray-500 py-10">No inquiries found</div>
          )}
        </div>
      </div>
    </ProtectedAdmin>
  )
}

export default function InquiriesPage() {
  return <AdminInquiriesContent />
}

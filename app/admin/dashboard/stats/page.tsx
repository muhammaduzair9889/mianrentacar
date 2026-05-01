'use client'
import { useEffect, useState, useMemo } from 'react'
import ProtectedAdmin from '../../../../components/ProtectedAdmin'
import { 
  Download, 
  FileText,
  Calendar,
  ChevronLeft,
  Filter,
  RefreshCw,
  BarChart3,
  TrendingUp,
  DollarSign,
  Users,
  Car,
  Clock,
  PieChart,
  TrendingDown,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as ReTooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart as RePieChart,
  Pie,
  Cell
} from 'recharts'
import { motion } from 'framer-motion'

function formatDate(d: Date) {
  return d.toISOString().slice(0, 10)
}

function formatDisplayDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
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

// Format currency to PKR
function formatCurrencyPKR(amount: number): string {
  if (amount === 0) return 'PKR 0'
  return `PKR ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

// Format number with commas
function formatNumber(num: number): string {
  return num.toLocaleString('en-US')
}

export default function AdminStatsPage() {
  const [from, setFrom] = useState<string>(formatDate(new Date(new Date().setDate(new Date().getDate() - 7))))
  const [to, setTo] = useState<string>(formatDate(new Date()))
  const [bookings, setBookings] = useState<any[]>([])
  const [allBookings, setAllBookings] = useState<any[]>([])
  const [inquiries, setInquiries] = useState<any[]>([])
  const [vehicles, setVehicles] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => { 
    load()
  }, [])

  async function load() {
    setLoading(true)
    try {
      const resAll = await fetch(`/api/admin/bookings`)
      const jsonAll = await resAll.json()
      setAllBookings(jsonAll.data || [])

      const resInquiries = await fetch('/api/admin/inquiries')
      const jsonInquiries = await resInquiries.json()
      if (jsonInquiries.success) setInquiries(jsonInquiries.data || [])

      const resVehicles = await fetch('/api/cars?pageSize=500')
      const jsonVehicles = await resVehicles.json()
      if (jsonVehicles.success) setVehicles(jsonVehicles.data || [])
    } catch (err) {
      console.error('Error loading data:', err)
    } finally {
      setLoading(false)
    }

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
      console.error('Error fetching range:', err)
    } finally {
      setLoading(false)
    }
  }

  // Calculate statistics
  const rangeFrom = from ? new Date(from) : (bookings.length ? new Date(Math.min(...bookings.map(b=>new Date(b.startDate).getTime()))) : new Date())
  const rangeTo = to ? new Date(to) : (bookings.length ? new Date(Math.max(...bookings.map(b=>new Date(b.startDate).getTime()))) : new Date())
  const days = generateDays(rangeFrom, rangeTo)
  
  const stats = days.map(d => {
    const key = d.toISOString().slice(0, 10)
    const items = bookings.filter(b => new Date(b.startDate).toISOString().slice(0, 10) === key)
    const count = items.length
    const profit = items.reduce((s: number, x: any) => s + (x.profit || 0), 0)
    const revenue = items.reduce((s: number, x: any) => s + (x.totalPrice || 0), 0)
    return { 
      date: key, 
      count, 
      profit, 
      revenue,
      items,
      displayDate: formatDisplayDate(key)
    }
  })

  // Overall statistics
  const overallCount = allBookings.length
  const overallProfit = allBookings.reduce((s: number, x: any) => s + (x.profit || 0), 0)
  const overallRevenue = allBookings.reduce((s: number, x: any) => s + (x.totalPrice || 0), 0)

  // Filter period statistics
  const filteredCount = bookings.length
  const filteredProfit = bookings.reduce((s: number, x: any) => s + (x.profit || 0), 0)
  const filteredRevenue = bookings.reduce((s: number, x: any) => s + (x.totalPrice || 0), 0)
  const dailyAvgProfit = days.length > 0 ? filteredProfit / days.length : 0
  const dailyAvgBookings = days.length > 0 ? filteredCount / days.length : 0
  const avgBookingValue = filteredCount > 0 ? filteredRevenue / filteredCount : 0

  const maxCount = Math.max(1, ...stats.map(s => s.count))
  const maxProfit = Math.max(1, ...stats.map(s => s.profit))

  // Top performing vehicles
  const vehicleStats = bookings.reduce((acc: any, booking) => {
    const vehicleId = booking.vehicleId?._id || booking.vehicleId
    const vehicleName = booking.vehicleId?.name || 'Unknown Vehicle'
    if (!acc[vehicleId]) {
      acc[vehicleId] = {
        name: vehicleName,
        bookings: 0,
        revenue: 0,
        profit: 0
      }
    }
    acc[vehicleId].bookings++
    acc[vehicleId].revenue += booking.totalPrice || 0
    acc[vehicleId].profit += booking.profit || 0
    return acc
  }, {})

  const topVehicles = Object.values(vehicleStats)
    .sort((a: any, b: any) => b.profit - a.profit)
    .slice(0, 3)

  const bookingsByCity = useMemo(() => {
    const map: Record<string, { city: string, count: number }> = {}
    allBookings.forEach(b => {
      const city = b.cityId?.city || b.vehicleId?.cityName || b.vehicleId?.location || 'Unknown'
      if (!map[city]) map[city] = { city, count: 0 }
      map[city].count += 1
    })
    return Object.values(map).sort((a, b) => b.count - a.count)
  }, [allBookings])

  const monthlyBookings = useMemo(() => {
    const map: Record<string, { month: string, count: number }> = {}
    allBookings.forEach(b => {
      const key = new Date(b.startDate).toISOString().slice(0, 7)
      if (!map[key]) map[key] = { month: key, count: 0 }
      map[key].count += 1
    })
    return Object.values(map).sort((a, b) => a.month.localeCompare(b.month))
  }, [allBookings])

  const mostViewedCars = useMemo(() => {
    return [...vehicles]
      .filter(v => typeof v.viewCount === 'number')
      .sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))
      .slice(0, 5)
  }, [vehicles])

  // Calculate trends
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayBookings = bookings.filter(b => 
    new Date(b.startDate).toDateString() === yesterday.toDateString()
  ).length
  const todayBookings = bookings.filter(b => 
    new Date(b.startDate).toDateString() === new Date().toDateString()
  ).length
  const bookingTrend = yesterdayBookings > 0 ? 
    ((todayBookings - yesterdayBookings) / yesterdayBookings * 100) : 0

  function downloadCSV() {
    const header = ['Date,Vehicle,Name,Duration,Price (PKR),Profit (PKR),Status']
    const rows: string[] = bookings.map(b => {
      const d = new Date(b.startDate).toISOString().slice(0,10)
      const car = (b.vehicleId && (b.vehicleId.name || b.vehicleId)) || ''
      const status = b.status || 'confirmed'
      return `${d},"${car}","${b.name}","${b.durationAmount || ''} ${b.durationUnit || ''}",${b.totalPrice || 0},${b.profit || 0},${status}`
    })
    const csv = header.concat(rows).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bookings_${from || 'all'}_to_${to || 'all'}_${new Date().toISOString().slice(0,10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  function downloadPDF() {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return
    
    const html = `<!DOCTYPE html>
      <html>
        <head>
          <title>Booking Details Report - CarRental</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
              margin: 40px; 
              color: #1e293b;
              background: #f8fafc;
            }
            .report-container {
              max-width: 1000px;
              margin: 0 auto;
              background: white;
              padding: 40px;
              border-radius: 16px;
              box-shadow: 0 10px 25px rgba(0,0,0,0.05);
            }
            .header {
              text-align: center;
              margin-bottom: 40px;
              padding-bottom: 30px;
              border-bottom: 2px solid #2563eb;
            }
            .company-name {
              font-size: 32px;
              font-weight: 700;
              color: #2563eb;
              margin-bottom: 8px;
            }
            .report-title {
              font-size: 28px;
              font-weight: 600;
              color: #1e293b;
              margin-bottom: 12px;
            }
            .period-info {
              font-size: 16px;
              color: #64748b;
            }
            .section-title {
              font-size: 20px;
              font-weight: 600;
              color: #1e293b;
              margin: 30px 0 20px;
              padding-bottom: 10px;
              border-bottom: 2px solid #e2e8f0;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
              font-size: 14px;
            }
            th {
              background: #f1f5f9;
              padding: 16px;
              text-align: left;
              font-weight: 600;
              color: #475569;
              border-bottom: 2px solid #e2e8f0;
            }
            td {
              padding: 14px 16px;
              border-bottom: 1px solid #e2e8f0;
              color: #475569;
            }
            .profit-positive {
              color: #10b981;
              font-weight: 600;
            }
            .footer {
              margin-top: 50px;
              padding-top: 30px;
              border-top: 2px solid #e2e8f0;
              text-align: center;
              color: #64748b;
              font-size: 12px;
            }
            .footer p {
              margin: 4px 0;
            }
            @media print {
              body { margin: 20px; background: white; }
              .report-container { box-shadow: none; padding: 20px; }
            }
          </style>
        </head>
        <body>
          <div class="report-container">
            <div class="header">
              <div class="company-name">CarRental</div>
              <div class="report-title">Booking Details Report</div>
              <div class="period-info">
                Period: ${from || 'All time'} to ${to || 'Present'} • 
                Generated: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
              </div>
            </div>
            
            <div class="section-title">Booking Details</div>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Vehicle</th>
                  <th>Customer</th>
                  <th>Duration</th>
                  <th>Price (PKR)</th>
                  <th>Profit (PKR)</th>
                </tr>
              </thead>
              <tbody>
                ${bookings.map(b => `
                  <tr>
                    <td>${new Date(b.startDate).toISOString().slice(0,10)}</td>
                    <td>${b.vehicleId?.name || b.vehicleId || ''}</td>
                    <td>${b.name}</td>
                    <td>${b.durationAmount || ''} ${b.durationUnit || ''}</td>
                    <td>${b.totalPrice || 0}</td>
                    <td class="${b.profit >= 0 ? 'profit-positive' : ''}">${b.profit || 0}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} CarRental Analytics Dashboard</p>
              <p>This report contains booking details only</p>
              <p>Confidential - For authorized personnel only</p>
            </div>
          </div>
        </body>
      </html>`
    
    printWindow.document.write(html)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 500)
  }

  return (
    <ProtectedAdmin>
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        {/* Animated Background Elements */}
        <div className="fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-50 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-50 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        </div>

        {/* Header Section */}
        <div className="bg-white/80 backdrop-blur-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <motion.div 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <a 
                  href="/admin/dashboard" 
                  className="p-2 hover:bg-blue-50 rounded-xl transition-all duration-200 group"
                >
                  <ChevronLeft className="h-5 w-5 text-blue-600 group-hover:-translate-x-1 transition-transform" />
                </a>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
                  <p className="text-gray-600 mt-1">Comprehensive booking insights and statistics</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={downloadCSV}
                  className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all duration-200 flex items-center gap-2 group"
                >
                  <Download size={16} />
                  <span>Export CSV</span>
                </button>
                <button
                  onClick={downloadPDF}
                  className="px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-200 flex items-center gap-2 group"
                >
                  <FileText size={16} />
                  <span>Save PDF</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Filter Section */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 mb-8 shadow-lg"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-100 rounded-xl">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Date Range Filter</h3>
                  <p className="text-sm text-gray-500">Select period for detailed analysis</p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3 flex-1 max-w-2xl">
                <div className="flex items-center gap-2 flex-1">
                  <div className="w-20 text-sm font-medium text-gray-700">From</div>
                  <input 
                    type="date" 
                    value={from} 
                    onChange={(e) => setFrom(e.target.value)} 
                    className="px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full"
                  />
                </div>
                
                <div className="flex items-center gap-2 flex-1">
                  <div className="w-20 text-sm font-medium text-gray-700">To</div>
                  <input 
                    type="date" 
                    value={to} 
                    onChange={(e) => setTo(e.target.value)} 
                    className="px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full"
                  />
                </div>
                
                <div className="flex gap-2">
                  <button 
                    onClick={fetchRange}
                    className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-blue-600/25 transition-all flex items-center gap-2"
                  >
                    <Filter size={16} />
                    Apply
                  </button>
                  
                  <button 
                    onClick={load}
                    className="px-3 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-all"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
              <button 
                onClick={async () => { 
                  setFrom(formatDate(new Date(new Date().setDate(new Date().getDate() - 7))))
                  setTo(formatDate(new Date()))
                  await fetchRange()
                }}
                className="px-3 py-1.5 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
              >
                Last 7 Days
              </button>
              <button 
                onClick={async () => { 
                  setFrom(formatDate(new Date(new Date().setDate(new Date().getDate() - 30))))
                  setTo(formatDate(new Date()))
                  await fetchRange()
                }}
                className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Last 30 Days
              </button>
              <button 
                onClick={async () => { 
                  const firstDay = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
                  setFrom(formatDate(firstDay))
                  setTo(formatDate(new Date()))
                  await fetchRange()
                }}
                className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                This Month
              </button>
              <button 
                onClick={async () => { 
                  setFrom('')
                  setTo('')
                  setBookings(allBookings)
                }}
                className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                All Time
              </button>
            </div>
          </motion.div>

          {/* Key Metrics Section */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Key Performance Metrics</h2>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                Real-time Data
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Total Bookings Card */}
              <div className="bg-gradient-to-br from-blue-50 to-white rounded-2xl border border-blue-100 p-6 hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                    <div className="text-3xl font-bold text-gray-900 mt-2">
                      {formatNumber(overallCount)}
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      {bookingTrend > 0 ? (
                        <>
                          <ArrowUpRight size={16} className="text-green-500" />
                          <span className="text-sm text-green-600">+{bookingTrend.toFixed(1)}% today</span>
                        </>
                      ) : (
                        <>
                          <ArrowDownRight size={16} className="text-red-500" />
                          <span className="text-sm text-red-600">{bookingTrend.toFixed(1)}% today</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-xl">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </div>

              {/* Total Profit Card */}
              <div className="bg-gradient-to-br from-green-50 to-white rounded-2xl border border-green-100 p-6 hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Profit</p>
                    <div className="text-3xl font-bold text-gray-900 mt-2">
                      {formatCurrencyPKR(overallProfit)}
                    </div>
                    <div className="text-sm text-gray-500 mt-3">
                      {formatCurrencyPKR(dailyAvgProfit)} daily average
                    </div>
                  </div>
                  <div className="p-3 bg-green-100 rounded-xl">
                    <DollarSign className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>

              {/* Filtered Period Card */}
              <div className="bg-gradient-to-br from-purple-50 to-white rounded-2xl border border-purple-100 p-6 hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Current Period</p>
                    <div className="text-3xl font-bold text-gray-900 mt-2">
                      {formatNumber(filteredCount)}
                    </div>
                    <div className="text-sm text-gray-500 mt-3">
                      {from ? `${formatDisplayDate(from)} to ${formatDisplayDate(to)}` : 'All bookings'}
                    </div>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-xl">
                    <BarChart3 className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </div>

              {/* Average Value Card */}
              <div className="bg-gradient-to-br from-amber-50 to-white rounded-2xl border border-amber-100 p-6 hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg. Booking Value</p>
                    <div className="text-3xl font-bold text-gray-900 mt-2">
                      {formatCurrencyPKR(avgBookingValue)}
                    </div>
                    <div className="text-sm text-gray-500 mt-3">
                      {dailyAvgBookings.toFixed(1)} bookings/day
                    </div>
                  </div>
                  <div className="p-3 bg-amber-100 rounded-xl">
                    <TrendingUp className="h-6 w-6 text-amber-600" />
                  </div>
                </div>
              </div>

              {/* Inquiries Card */}
              <div className="bg-gradient-to-br from-sky-50 to-white rounded-2xl border border-sky-100 p-6 hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Inquiries</p>
                    <div className="text-3xl font-bold text-gray-900 mt-2">{inquiries.length}</div>
                    <div className="text-sm text-gray-500 mt-3">Leads captured across cities</div>
                  </div>
                  <div className="p-3 bg-sky-100 rounded-xl">
                    <CheckCircle className="h-6 w-6 text-sky-600" />
                  </div>
                </div>
              </div>

              {/* Fleet Size Card */}
              <div className="bg-gradient-to-br from-slate-50 to-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Vehicles</p>
                    <div className="text-3xl font-bold text-gray-900 mt-2">{vehicles.length}</div>
                    <div className="text-sm text-gray-500 mt-3">Across all branches</div>
                  </div>
                  <div className="p-3 bg-slate-100 rounded-xl">
                    <Car className="h-6 w-6 text-slate-700" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Daily Analytics Section */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Daily Analytics</h2>
              <div className="text-sm text-gray-500">
                {stats.length} days analyzed
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Daily Bookings */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Car className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Daily Bookings</h3>
                      <p className="text-sm text-gray-500">Number of rentals per day</p>
                    </div>
                  </div>
                  <div className="text-sm font-medium text-blue-600">
                    Max: {maxCount}
                  </div>
                </div>
                
                <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                  {stats.map(s => (
                    <div key={s.date} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                      <div className="min-w-24">
                        <div className="font-medium text-gray-900">{s.displayDate}</div>
                        <div className="text-xs text-gray-500">{s.count} bookings</div>
                      </div>
                      <div className="flex-1">
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full" 
                            style={{ width: `${(s.count / maxCount) * 100}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-sm font-medium text-gray-900">
                        {s.count}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Daily Profit */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <DollarSign className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Daily Profit</h3>
                      <p className="text-sm text-gray-500">Profit generated per day</p>
                    </div>
                  </div>
                  <div className="text-sm font-medium text-green-600">
                    Max: {formatCurrencyPKR(maxProfit)}
                  </div>
                </div>
                
                <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                  {stats.map(s => (
                    <div key={s.date} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                      <div className="min-w-24">
                        <div className="font-medium text-gray-900">{s.displayDate}</div>
                        <div className="text-xs text-gray-500">{formatCurrencyPKR(s.profit)}</div>
                      </div>
                      <div className="flex-1">
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-2 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full" 
                            style={{ width: `${(s.profit / maxProfit) * 100}%` }}
                          />
                        </div>
                      </div>
                      <div className={`text-sm font-medium ${s.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrencyPKR(s.profit)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* City & Trend Analytics */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="mb-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Bookings per City</h3>
                  <span className="text-xs text-gray-500">Top locations</span>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bookingsByCity} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="city" tick={{ fontSize: 12 }} interval={0} angle={-10} textAnchor="end" height={60} />
                      <YAxis allowDecimals={false} />
                      <ReTooltip cursor={{ fill: '#f8fafc' }} />
                      <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Monthly Bookings</h3>
                  <span className="text-xs text-gray-500">12-month trend</span>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyBookings} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} />
                      <ReTooltip cursor={{ fill: '#f8fafc' }} />
                      <Bar dataKey="count" fill="#22c55e" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Most Viewed Vehicles */}
          {mostViewedCars.length > 0 && (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.38 }}
              className="mb-8"
            >
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Most Viewed Vehicles</h3>
                  <span className="text-xs text-gray-500">Based on detail page views</span>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {mostViewedCars.map((car, idx) => (
                    <div key={car._id} className="border rounded-xl p-4 bg-white shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-semibold text-gray-900 text-sm">{car.make} {car.model}</div>
                        <span className="text-xs text-gray-500">#{idx + 1}</span>
                      </div>
                      <div className="text-2xl font-bold text-blue-600">{car.viewCount || 0}</div>
                      <div className="text-xs text-gray-500">views</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Top Vehicles Section */}
          {topVehicles.length > 0 && (
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mb-8"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Top Performing Vehicles</h2>
                <div className="text-sm text-gray-500">
                  By total profit generated
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {topVehicles.map((vehicle: any, index) => (
                  <div key={index} className="bg-gradient-to-br from-white to-gray-50 rounded-2xl border border-gray-200 p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        index === 0 ? 'bg-gradient-to-br from-yellow-100 to-yellow-50' :
                        index === 1 ? 'bg-gradient-to-br from-gray-100 to-gray-50' :
                        'bg-gradient-to-br from-amber-100 to-amber-50'
                      }`}>
                        <span className={`font-bold ${
                          index === 0 ? 'text-yellow-600' :
                          index === 1 ? 'text-gray-600' :
                          'text-amber-600'
                        }`}>
                          #{index + 1}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">{vehicle.name}</h4>
                        <p className="text-sm text-gray-500">{vehicle.bookings} bookings</p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Total Profit</span>
                        <span className="font-bold text-green-600">{formatCurrencyPKR(vehicle.profit)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Total Revenue</span>
                        <span className="font-medium text-gray-900">{formatCurrencyPKR(vehicle.revenue)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Avg. per Booking</span>
                        <span className="font-medium text-blue-600">
                          {formatCurrencyPKR(vehicle.revenue / vehicle.bookings)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Booking Details Table */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 overflow-hidden shadow-lg"
          >
            <div className="p-6 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <FileText className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Booking Details</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Detailed view of all bookings in the selected period
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
                    {formatNumber(bookings.length)} bookings
                  </div>
                  <div className="px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-sm font-medium">
                    {formatCurrencyPKR(filteredProfit)} profit
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Vehicle</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Duration</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Price (PKR)</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Profit (PKR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {bookings.map(b => (
                    <tr key={b._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {new Date(b.startDate).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(b.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {b.vehicleId?.name || b.vehicleId || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {b.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {b.email || b.phone || ''}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {b.durationAmount} {b.durationUnit}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {formatCurrencyPKR(b.totalPrice || 0)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className={`text-sm font-semibold ${b.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrencyPKR(b.profit || 0)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="p-12 text-center">
                <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                <p className="mt-3 text-gray-600">Loading booking data...</p>
              </div>
            )}

            {/* Empty State */}
            {!loading && bookings.length === 0 && (
              <div className="p-12 text-center">
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <BarChart3 className="h-10 w-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings found</h3>
                <p className="text-gray-600 max-w-md mx-auto mb-6">
                  Adjust your date filters or try selecting a different time period to view booking data.
                </p>
                <button
                  onClick={() => {
                    setFrom(formatDate(new Date(new Date().setDate(new Date().getDate() - 7))))
                    setTo(formatDate(new Date()))
                    fetchRange()
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Show Last 7 Days
                </button>
              </div>
            )}
          </motion.div>

          {/* Footer Section */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-8 text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full mb-3">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-sm text-gray-600">Data updates in real-time</span>
            </div>
            <p className="text-gray-500 text-sm">
              © {new Date().getFullYear()} CarRental Analytics Dashboard • 
              <span className="mx-2">•</span>
              All prices in PKR • 
              <span className="mx-2">•</span>
              Last updated: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Add custom animations */}
      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </ProtectedAdmin>
  )
}
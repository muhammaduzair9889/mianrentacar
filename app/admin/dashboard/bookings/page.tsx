'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import ProtectedAdmin from '../../../../components/ProtectedAdmin'
import { 
  Calendar,
  Car,
  User,
  Phone,
  Mail,
  DollarSign,
  Clock,
  FileText,
  ChevronLeft,
  Plus,
  RefreshCw,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  MoreVertical,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  X
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const DURATION_UNITS = ['hours', 'days', 'weeks']
const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle },
  { value: 'confirmed', label: 'Confirmed', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-800', icon: XCircle },
]

function AdminBookingsContent() {
  const router = useRouter()
  const [bookings, setBookings] = useState<any[]>([])
  const [vehicles, setVehicles] = useState<any[]>([])
  const [form, setForm] = useState<any>({ 
    vehicleId: '', 
    name: '', 
    email: '', 
    phone: '', 
    startDate: '', 
    endDate: '', 
    durationAmount: '', 
    durationUnit: 'days', 
    profit: '', 
    totalPrice: '', 
    adminNote: '',
    status: 'pending'
  })
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showAddBookingModal, setShowAddBookingModal] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState<any>(null)
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [dateRangeFilter, setDateRangeFilter] = useState({
    startDate: '',
    endDate: ''
  })

  useEffect(() => { 
    load() 
    loadVehicles()
  }, [])

  async function load() {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/bookings')
      const json = await res.json()
      // Sort bookings by creation date descending (newest first)
      const sortedBookings = (json.data || []).sort((a: any, b: any) => {
        return new Date(b.createdAt || b.startDate).getTime() - new Date(a.createdAt || a.startDate).getTime()
      })
      setBookings(sortedBookings)
    } catch (err) {
      console.error('Error loading bookings:', err)
    } finally {
      setLoading(false)
    }
  }

  async function loadVehicles() {
    try {
      const res = await fetch('/api/cars')
      const json = await res.json()
      setVehicles(json.data || [])
    } catch (err) {
      console.error('Error loading vehicles:', err)
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      await fetch(`/api/bookings/${id}`, { 
        method: 'PUT', 
        headers: { 'content-type': 'application/json' }, 
        body: JSON.stringify({ status }) 
      })
      load()
    } catch (err) {
      console.error('Error updating status:', err)
    }
  }

  function handleFormChange(key: string, value: any) {
    setForm((p: any) => ({ ...p, [key]: value }))
  }

  function resetForm() {
    setForm({ 
      vehicleId: '', 
      name: '', 
      email: '', 
      phone: '', 
      startDate: '', 
      endDate: '', 
      durationAmount: '', 
      durationUnit: 'days', 
      profit: '', 
      totalPrice: '', 
      adminNote: '',
      status: 'pending'
    })
  }

  async function submitManualBooking(e: any) {
    e.preventDefault()
    setLoading(true)
    try {
      const payload: any = { ...form }
      if (!payload.totalPrice) delete payload.totalPrice
      if (!payload.profit) delete payload.profit
      if (!payload.durationAmount) delete payload.durationAmount
      
      const res = await fetch('/api/admin/bookings', { 
        method: 'POST', 
        headers: { 'content-type': 'application/json' }, 
        body: JSON.stringify(payload) 
      })
      const json = await res.json()
      
      if (res.ok && json.success) {
        // Success notification would go here
        resetForm()
        setShowAddBookingModal(false)
        load()
        alert('Booking added successfully!')
      } else {
        alert(json.message || 'Failed to add booking')
      }
    } catch (err) {
      console.error('Error adding booking:', err)
      alert('An error occurred while adding the booking')
    } finally {
      setLoading(false)
    }
  }

  async function deleteBooking(id: string) {
    if (!confirm('Are you sure you want to delete this booking? This action cannot be undone.')) return
    
    try {
      await fetch(`/api/admin/bookings/${id}`, { method: 'DELETE' })
      load()
    } catch (err) {
      console.error('Error deleting booking:', err)
    }
  }

  // Filter bookings
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = searchQuery === '' || 
      booking.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.phone?.includes(searchQuery) ||
      booking.vehicleId?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter
    
    // Date range filter
    const bookingDate = new Date(booking.startDate)
    const matchesDateRange = 
      (!dateRangeFilter.startDate || bookingDate >= new Date(dateRangeFilter.startDate)) &&
      (!dateRangeFilter.endDate || bookingDate <= new Date(dateRangeFilter.endDate))
    
    return matchesSearch && matchesStatus && matchesDateRange
  })

  // Calculate statistics
  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
    totalRevenue: bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0),
    totalProfit: bookings.reduce((sum, b) => sum + (b.profit || 0), 0),
  }

  function formatDate(dateString: string) {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    }).format(date)
  }

  function formatCurrency(amount: number) {
    return `PKR ${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }

  // Handle Add Booking button click - OPEN MODAL
  const handleAddBookingClick = () => {
    setShowAddBookingModal(true)
  }

  // Clear date range filter
  const clearDateFilter = () => {
    setDateRangeFilter({ startDate: '', endDate: '' })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <a 
                href="/admin/dashboard" 
                className="p-2 hover:bg-blue-50 rounded-xl transition-all duration-200 group"
              >
                <ChevronLeft className="h-5 w-5 text-blue-600 group-hover:-translate-x-1 transition-transform" />
              </a>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Bookings Management</h1>
                <p className="text-gray-600 text-sm mt-1">
                  Manage and track all vehicle bookings
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={load}
                className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-all flex items-center gap-2"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
              <button
                onClick={handleAddBookingClick}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg text-sm font-medium hover:shadow-lg hover:shadow-blue-600/25 transition-all flex items-center gap-2"
              >
                <Plus size={16} />
                Add Booking
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-white rounded-xl sm:rounded-2xl border border-blue-100 p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Total Bookings</p>
                <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-1 sm:mt-2">
                  {stats.total}
                </div>
              </div>
              <div className="p-2 sm:p-3 bg-blue-100 rounded-lg sm:rounded-xl">
                <Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-white rounded-xl sm:rounded-2xl border border-green-100 p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Total Revenue</p>
                <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-1 sm:mt-2">
                  {formatCurrency(stats.totalRevenue)}
                </div>
              </div>
              <div className="p-2 sm:p-3 bg-green-100 rounded-lg sm:rounded-xl">
                <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-white rounded-xl sm:rounded-2xl border border-purple-100 p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Confirmed</p>
                <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-1 sm:mt-2">
                  {stats.confirmed}
                </div>
                <div className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-2">
                  {stats.pending} pending • {stats.cancelled} cancelled
                </div>
              </div>
              <div className="p-2 sm:p-3 bg-purple-100 rounded-lg sm:rounded-xl">
                <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-white rounded-xl sm:rounded-2xl border border-amber-100 p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Total Profit</p>
                <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-1 sm:mt-2">
                  {formatCurrency(stats.totalProfit)}
                </div>
              </div>
              <div className="p-2 sm:p-3 bg-amber-100 rounded-lg sm:rounded-xl">
                <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-amber-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-xl sm:rounded-2xl border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <Filter className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Filter Bookings</h3>
                <p className="text-xs sm:text-sm text-gray-500">Search and filter by various criteria</p>
              </div>
            </div>
            
            <div className="w-full lg:w-auto">
              {/* Mobile Filter Toggle */}
              <div className="lg:hidden mb-3">
                <button
                  onClick={() => setShowMobileFilters(!showMobileFilters)}
                  className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg text-sm font-medium text-gray-700"
                >
                  <span>Filter Options</span>
                  {showMobileFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>

              {/* Search and Filters */}
              <div className="space-y-3 sm:space-y-0 sm:flex sm:items-center sm:gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search bookings..."
                    className="pl-9 sm:pl-10 pr-4 py-2 sm:py-2.5 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>
                
                {/* Status Filters - Desktop */}
                <div className="hidden lg:flex gap-2">
                  <button
                    onClick={() => setStatusFilter('all')}
                    className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                      statusFilter === 'all' 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    All
                  </button>
                  {STATUS_OPTIONS.map(option => {
                    const Icon = option.icon
                    return (
                      <button
                        key={option.value}
                        onClick={() => setStatusFilter(option.value)}
                        className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1 sm:gap-2 whitespace-nowrap ${
                          statusFilter === option.value 
                            ? option.color 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <Icon size={14} className="sm:w-4 sm:h-4" />
                        <span className="hidden sm:inline">{option.label}</span>
                        <span className="sm:hidden">{option.label.charAt(0)}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Date Range Filter - Always visible */}
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">From Date</label>
                  <input
                    type="date"
                    value={dateRangeFilter.startDate}
                    onChange={(e) => setDateRangeFilter(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">To Date</label>
                  <input
                    type="date"
                    value={dateRangeFilter.endDate}
                    onChange={(e) => setDateRangeFilter(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">&nbsp;</label>
                  <button
                    onClick={clearDateFilter}
                    className="w-full px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
                  >
                    Clear Dates
                  </button>
                </div>
              </div>

              {/* Status Filters - Mobile (Collapsible) */}
              <AnimatePresence>
                {showMobileFilters && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="lg:hidden space-y-2 overflow-hidden mt-3"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setStatusFilter('all')}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          statusFilter === 'all' 
                            ? 'bg-blue-100 text-blue-700' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        All Bookings
                      </button>
                      {STATUS_OPTIONS.map(option => {
                        const Icon = option.icon
                        return (
                          <button
                            key={option.value}
                            onClick={() => setStatusFilter(option.value)}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                              statusFilter === option.value 
                                ? option.color 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            <Icon size={16} />
                            {option.label}
                          </button>
                        )
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Bookings List */}
        <div className="bg-white rounded-xl sm:rounded-2xl border border-gray-200 overflow-hidden shadow-lg">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">All Bookings</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {filteredBookings.length} bookings found • Showing newest first
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="text-sm text-gray-500">
                  Showing {filteredBookings.length} of {bookings.length}
                </div>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="p-8 sm:p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 sm:h-10 sm:w-10 border-b-2 border-blue-600"></div>
              <p className="mt-3 text-gray-600">Loading bookings...</p>
            </div>
          )}

          {/* Bookings Grid/List */}
          <div className="divide-y divide-gray-200">
            {filteredBookings.length === 0 ? (
              <div className="p-8 sm:p-12 text-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <Calendar className="h-8 w-8 sm:h-10 sm:w-10 text-gray-400" />
                </div>
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No bookings found</h3>
                <p className="text-gray-600 max-w-md mx-auto mb-4 sm:mb-6 text-sm sm:text-base">
                  {searchQuery || statusFilter !== 'all' || dateRangeFilter.startDate || dateRangeFilter.endDate
                    ? 'Try adjusting your search or filter criteria'
                    : 'No bookings have been created yet. Start by adding your first booking.'}
                </p>
                {!searchQuery && statusFilter === 'all' && !dateRangeFilter.startDate && !dateRangeFilter.endDate && (
                  <button
                    onClick={handleAddBookingClick}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base"
                  >
                    Add First Booking
                  </button>
                )}
              </div>
            ) : (
              filteredBookings.map(booking => {
                const StatusIcon = STATUS_OPTIONS.find(s => s.value === booking.status)?.icon || AlertCircle
                const statusColor = STATUS_OPTIONS.find(s => s.value === booking.status)?.color || 'bg-gray-100 text-gray-800'
                
                return (
                  <div key={booking._id} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      {/* Booking Info */}
                      <div className="flex-1">
                        <div className="flex items-start gap-3 sm:gap-4">
                          <div className={`p-2 sm:p-3 rounded-lg sm:rounded-xl ${statusColor} flex-shrink-0`}>
                            <StatusIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-3">
                              <h4 className="font-semibold text-gray-900 text-sm sm:text-base truncate">{booking.name}</h4>
                              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                                {booking.email && (
                                  <span className="text-xs sm:text-sm text-gray-500 flex items-center gap-1">
                                    <Mail size={12} className="sm:w-3 sm:h-3" />
                                    <span className="truncate">{booking.email}</span>
                                  </span>
                                )}
                                {booking.phone && (
                                  <span className="text-xs sm:text-sm text-gray-500 flex items-center gap-1">
                                    <Phone size={12} className="sm:w-3 sm:h-3" />
                                    {booking.phone}
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                              <div>
                                <div className="text-xs sm:text-sm text-gray-500">Vehicle</div>
                                <div className="font-medium text-gray-900 text-sm sm:text-base flex items-center gap-1 sm:gap-2 truncate">
                                  <Car size={14} className="sm:w-4 sm:h-4 flex-shrink-0" />
                                  <span className="truncate">{booking.vehicleId?.name || `${booking.vehicleId?.make} ${booking.vehicleId?.model}` || 'Unknown Vehicle'}</span>
                                </div>
                              </div>
                              
                              <div>
                                <div className="text-xs sm:text-sm text-gray-500">Booking Period</div>
                                <div className="font-medium text-gray-900 text-sm sm:text-base flex items-center gap-1 sm:gap-2">
                                  <Calendar size={14} className="sm:w-4 sm:h-4 flex-shrink-0" />
                                  <span>{formatDate(booking.startDate)} → {formatDate(booking.endDate)}</span>
                                </div>
                              </div>
                              
                              <div>
                                <div className="text-xs sm:text-sm text-gray-500">Duration</div>
                                <div className="font-medium text-gray-900 text-sm sm:text-base flex items-center gap-1 sm:gap-2">
                                  <Clock size={14} className="sm:w-4 sm:h-4 flex-shrink-0" />
                                  <span>{booking.durationAmount ? `${booking.durationAmount} ${booking.durationUnit}` : 'Not specified'}</span>
                                </div>
                              </div>

                              <div>
                                <div className="text-xs sm:text-sm text-gray-500">Created</div>
                                <div className="font-medium text-gray-900 text-sm sm:text-base flex items-center gap-1 sm:gap-2">
                                  <Calendar size={14} className="sm:w-4 sm:h-4 flex-shrink-0" />
                                  <span>{formatDate(booking.createdAt)}</span>
                                </div>
                              </div>
                            </div>
                            
                            {booking.adminNote && (
                              <div className="mt-3 p-2 sm:p-3 bg-gray-50 rounded-lg">
                                <div className="text-xs sm:text-sm text-gray-500">Admin Note</div>
                                <div className="text-xs sm:text-sm text-gray-700 line-clamp-2">{booking.adminNote}</div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {/* Actions and Totals */}
                      <div className="lg:text-right lg:min-w-48">
                        <div className="mb-3 sm:mb-4">
                          <div className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">
                            {formatCurrency(booking.totalPrice || 0)}
                          </div>
                          {booking.profit && (
                            <div className="text-xs sm:text-sm text-green-600 font-medium">
                              Profit: {formatCurrency(booking.profit)}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-center justify-between lg:justify-end gap-2">
                          <div className="relative">
                            <select 
                              value={booking.status} 
                              onChange={(e) => updateStatus(booking._id, e.target.value)} 
                              className="px-2 sm:px-3 py-1 sm:py-1.5 border border-gray-300 rounded-lg text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full sm:w-auto appearance-none"
                              style={{ 
                                backgroundColor: STATUS_OPTIONS.find(s => s.value === booking.status)?.color.split(' ')[0] 
                              }}
                            >
                              {STATUS_OPTIONS.map(option => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          
                          <button
                            onClick={() => deleteBooking(booking._id)}
                            className="p-1.5 sm:p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                            title="Delete booking"
                          >
                            <Trash2 size={16} className="sm:w-5 sm:h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-6 sm:mt-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-50 rounded-full mb-3">
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-xs sm:text-sm text-gray-600">Real-time updates</span>
          </div>
          <p className="text-gray-500 text-xs sm:text-sm">
            © {new Date().getFullYear()} CarRental Admin Dashboard • 
            <span className="mx-1 sm:mx-2">•</span>
            All prices in PKR • 
            <span className="mx-1 sm:mx-2">•</span>
            Showing newest bookings first • 
            <span className="mx-1 sm:mx-2">•</span>
            Last updated: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>

      {/* Add Booking Modal */}
      <AnimatePresence>
        {showAddBookingModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between rounded-t-2xl">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Add New Booking</h2>
                  <p className="text-gray-600 mt-1">Fill in the booking details below</p>
                </div>
                <button
                  onClick={() => {
                    setShowAddBookingModal(false)
                    resetForm()
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={submitManualBooking} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  {/* Vehicle Selection */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Car size={16} className="inline mr-2" />
                      Select Vehicle *
                    </label>
                    <select
                      required
                      value={form.vehicleId}
                      onChange={(e) => handleFormChange('vehicleId', e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    >
                      <option value="">Choose a vehicle</option>
                      {vehicles.map((vehicle) => (
                        <option key={vehicle._id} value={vehicle._id}>
                          {vehicle.name || `${vehicle.make} ${vehicle.model}`} - {vehicle.plateNumber}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Customer Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <User size={16} className="inline mr-2" />
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => handleFormChange('name', e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="John Doe"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Mail size={16} className="inline mr-2" />
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => handleFormChange('email', e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="john@example.com"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Phone size={16} className="inline mr-2" />
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => handleFormChange('phone', e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="+92 300 1234567"
                    />
                  </div>

                  {/* Start Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Calendar size={16} className="inline mr-2" />
                      Start Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={form.startDate}
                      onChange={(e) => handleFormChange('startDate', e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>

                  {/* End Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Calendar size={16} className="inline mr-2" />
                      End Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={form.endDate}
                      onChange={(e) => handleFormChange('endDate', e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>

                  {/* Duration Amount */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Clock size={16} className="inline mr-2" />
                      Duration Amount
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={form.durationAmount}
                      onChange={(e) => handleFormChange('durationAmount', e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="e.g., 3"
                    />
                  </div>

                  {/* Duration Unit */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duration Unit
                    </label>
                    <select
                      value={form.durationUnit}
                      onChange={(e) => handleFormChange('durationUnit', e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    >
                      {DURATION_UNITS.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit.charAt(0).toUpperCase() + unit.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Total Price */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <DollarSign size={16} className="inline mr-2" />
                      Total Price (PKR) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={form.totalPrice}
                      onChange={(e) => handleFormChange('totalPrice', e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="0.00"
                    />
                  </div>

                  {/* Profit */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <TrendingUp size={16} className="inline mr-2" />
                      Profit (PKR)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.profit}
                      onChange={(e) => handleFormChange('profit', e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="0.00"
                    />
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status *
                    </label>
                    <select
                      required
                      value={form.status}
                      onChange={(e) => handleFormChange('status', e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Admin Note */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <FileText size={16} className="inline mr-2" />
                      Admin Note
                    </label>
                    <textarea
                      value={form.adminNote}
                      onChange={(e) => handleFormChange('adminNote', e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      rows={3}
                      placeholder="Any special instructions or notes..."
                    />
                  </div>
                </div>

                {/* Form Actions */}
                <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddBookingModal(false)
                      resetForm()
                    }}
                    className="px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg hover:shadow-blue-600/25 transition-all text-sm font-medium flex-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <Plus size={16} />
                        Add Booking
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
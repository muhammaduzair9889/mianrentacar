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
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  X
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import jsPDF from 'jspdf'

const DURATION_UNITS = ['hours', 'days', 'weeks']
const STATUS_OPTIONS = [
  { value: 'new', label: 'New', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: AlertCircle },
  { value: 'contacted', label: 'Contacted', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: Clock },
  { value: 'confirmed', label: 'Confirmed', color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircle },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-800 border-red-200', icon: XCircle },
  { value: 'pending', label: 'Pending (Legacy)', color: 'bg-gray-100 text-gray-800 border-gray-200', icon: AlertCircle },
]

// Declare jsPDF autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF
    lastAutoTable?: {
      finalY: number
    }
  }
}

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
    status: 'new'
  })
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showAddBookingModal, setShowAddBookingModal] = useState(false)
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [dateRangeFilter, setDateRangeFilter] = useState({
    startDate: '',
    endDate: ''
  })
  const [role, setRole] = useState('')
  const canEdit = role === 'admin'

  useEffect(() => { 
    load() 
    loadVehicles()
    fetch('/api/admin/me')
      .then(res => res.json())
      .then(json => setRole(json?.data?.role || ''))
      .catch(() => setRole(''))
  }, [])

  async function load() {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/bookings')
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      
      const contentType = res.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text()
        console.error('Non-JSON response:', text.substring(0, 200))
        throw new Error('Server returned non-JSON response')
      }
      
      const json = await res.json()
      
      if (!json.success) {
        throw new Error(json.message || 'Failed to load bookings')
      }
      
      // Sort bookings by creation date descending (newest first)
      const sortedBookings = (json.data || []).sort((a: any, b: any) => {
        return new Date(b.createdAt || b.startDate).getTime() - new Date(a.createdAt || a.startDate).getTime()
      })
      setBookings(sortedBookings)
    } catch (err: any) {
      console.error('Error loading bookings:', err)
      alert(`Error loading bookings: ${err.message}`)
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
    if (!canEdit) {
      alert('Only admins can update booking status.')
      return
    }
    try {
      const res = await fetch(`/api/bookings/${id}`, { 
        method: 'PUT', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ status }) 
      })
      const data = await res.json()
      if (data.success) {
        load() // Refresh the list
      } else {
        alert(`Error: ${data.message}`)
      }
    } catch (err) {
      console.error('Error updating status:', err)
      alert('Failed to update booking status')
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
      status: 'new'
    })
  }

  async function submitManualBooking(e: any) {
    e.preventDefault()
    if (!canEdit) {
      alert('Only admins can add bookings.')
      return
    }
    setLoading(true)
    try {
      const payload: any = { ...form }
      if (!payload.totalPrice) delete payload.totalPrice
      if (!payload.profit) delete payload.profit
      if (!payload.durationAmount) delete payload.durationAmount
      
      const res = await fetch('/api/admin/bookings', { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload) 
      })
      
      const contentType = res.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text()
        console.error('Non-JSON response:', text.substring(0, 200))
        throw new Error('Server returned non-JSON response')
      }
      
      const json = await res.json()
      
      if (res.ok && json.success) {
        resetForm()
        setShowAddBookingModal(false)
        load()
        alert('Booking added successfully!')
      } else {
        alert(json.message || 'Failed to add booking')
      }
    } catch (err: any) {
      console.error('Error adding booking:', err)
      alert(`Error: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Filter bookings
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = searchQuery === '' || 
      booking.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.phone?.includes(searchQuery) ||
      (booking.vehicleId?.make && booking.vehicleId?.make.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (booking.vehicleId?.model && booking.vehicleId?.model.toLowerCase().includes(searchQuery.toLowerCase()))
    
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
    new: bookings.filter(b => b.status === 'new').length,
    contacted: bookings.filter(b => b.status === 'contacted').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
    pendingLegacy: bookings.filter(b => b.status === 'pending').length,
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

  // Handle Add Booking button click
  const handleAddBookingClick = () => {
    if (!canEdit) {
      alert('Only admins can add bookings.')
      return
    }
    setShowAddBookingModal(true)
  }

  // Clear date range filter
  const clearDateFilter = () => {
    setDateRangeFilter({ startDate: '', endDate: '' })
  }

  // Export bookings as PDF - OPTIMIZED COLUMN WIDTHS
  const exportBookingsPDF = () => {
    try {
      // Initialize PDF in landscape for better width
      const doc = new jsPDF('l', 'mm', 'a4');
      
      // Title
      doc.setFontSize(18);
      doc.setTextColor(40, 40, 40);
      doc.text('Car Rental Bookings Report', 14, 20);
      
      // Subtitle
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 28);
      
      // Filters info
      let yPos = 36;
      
      if (statusFilter !== 'all') {
        const statusLabel = STATUS_OPTIONS.find(s => s.value === statusFilter)?.label || statusFilter;
        doc.text(`Status: ${statusLabel}`, 14, yPos);
        yPos += 6;
      }
      
      if (dateRangeFilter.startDate || dateRangeFilter.endDate) {
        const startDate = dateRangeFilter.startDate || 'Any';
        const endDate = dateRangeFilter.endDate || 'Any';
        doc.text(`Date Range: ${startDate} to ${endDate}`, 14, yPos);
        yPos += 6;
      }
      
      if (searchQuery) {
        doc.text(`Search: "${searchQuery}"`, 14, yPos);
        yPos += 6;
      }
      
      doc.text(`Total Bookings: ${filteredBookings.length}`, 14, yPos);
      yPos += 10;
      
      // Check if there are bookings to export
      if (filteredBookings.length === 0) {
        doc.setFontSize(12);
        doc.setTextColor(150, 150, 150);
        doc.text('No bookings found to export.', 14, yPos);
        doc.save(`bookings-report-empty-${new Date().toISOString().split('T')[0]}.pdf`);
        return;
      }
      
      // Prepare table data with optimized column widths
      const tableData = filteredBookings.map(booking => {
        const vehicleInfo = booking.vehicleId 
          ? `${booking.vehicleId.make || ''} ${booking.vehicleId.model || ''}`.trim()
          : 'N/A';
        
        const status = booking.status 
          ? booking.status.charAt(0).toUpperCase() + booking.status.slice(1)
          : 'N/A';
        
        const totalPrice = booking.totalPrice || 0;
        
        return [
          booking.name || 'N/A',
          booking.email || 'N/A',
          booking.phone || 'N/A',
          vehicleInfo,
          formatDate(booking.startDate),
          formatDate(booking.endDate),
          status,
          `PKR ${totalPrice.toLocaleString()}`
        ];
      });
      
      // Define table columns
      const headers = [['Customer', 'Email', 'Phone', 'Vehicle', 'Start Date', 'End Date', 'Status', 'Total']];
      
      // Dynamically import autoTable
      import('jspdf-autotable').then((autoTableModule) => {
        // Apply autoTable plugin
        const autoTable = autoTableModule.default;
        
        // Calculate page width (landscape A4 is 297mm)
        const pageWidth = 297;
        const margin = 10; // Reduced margin from 14mm to 10mm for more space
        const availableWidth = pageWidth - (margin * 2);
        
        // OPTIMIZED COLUMN WIDTHS - Balanced distribution
        // Total available width: 297 - 20 = 277mm
        const columnWidths = {
          0: 30,  // Customer (increased from 25)
          1: 45,  // Email (increased from 35)
          2: 28,  // Phone (increased from 22)
          3: 38,  // Vehicle (slightly increased)
          4: 25,  // Start Date
          5: 25,  // End Date
          6: 20,  // Status
          7: 28   // Total (slightly reduced to balance)
        };
        
        // Verify total width
        const totalWidth = Object.values(columnWidths).reduce((a, b) => a + b, 0);
        
        // Add table with optimized column widths
        autoTable(doc, {
          head: headers,
          body: tableData,
          startY: yPos,
          theme: 'grid',
          headStyles: {
            fillColor: [59, 130, 246], // Blue color
            textColor: 255,
            fontSize: 9,
            fontStyle: 'bold',
            halign: 'center',
            cellPadding: 2
          },
          bodyStyles: {
            fontSize: 8,
            textColor: [40, 40, 40],
            cellPadding: 2,
          //  lineHeight: 1.2
          },
          alternateRowStyles: {
            fillColor: [248, 250, 252]
          },
          margin: { top: yPos, left: margin, right: margin }, // Balanced margins
          styles: {
            overflow: 'linebreak',
            cellWidth: 'wrap',
            lineWidth: 0.1,
            lineColor: [200, 200, 200],
            font: 'helvetica'
          },
          columnStyles: {
            0: { 
              cellWidth: columnWidths[0], 
              halign: 'left',
              valign: 'middle'
            }, // Customer
            1: { 
              cellWidth: columnWidths[1], 
              halign: 'left',
              valign: 'middle',
              fontStyle: 'normal'
            }, // Email
            2: { 
              cellWidth: columnWidths[2], 
              halign: 'left',
              valign: 'middle'
            }, // Phone
            3: { 
              cellWidth: columnWidths[3], 
              halign: 'left',
              valign: 'middle'
            }, // Vehicle
            4: { 
              cellWidth: columnWidths[4], 
              halign: 'center',
              valign: 'middle'
            }, // Start Date
            5: { 
              cellWidth: columnWidths[5], 
              halign: 'center',
              valign: 'middle'
            }, // End Date
            6: { 
              cellWidth: columnWidths[6], 
              halign: 'center',
              valign: 'middle'
            }, // Status
            7: { 
              cellWidth: columnWidths[7], 
              halign: 'right',
              valign: 'middle',
              fontStyle: 'bold'
            }  // Total
          },
          didDrawPage: function (data: any) {
            // Add page number
            const pageCount = doc.getNumberOfPages();
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.text(
              `Page ${data.pageNumber} of ${pageCount}`,
              doc.internal.pageSize.width / 2,
              doc.internal.pageSize.height - 10,
              { align: 'center' }
            );
          }
        });
        
        // Get final Y position after table
        const finalY = (doc as any).lastAutoTable?.finalY || yPos + 50;
        
        // Add summary section
        doc.setFontSize(12);
        doc.setTextColor(40, 40, 40);
        doc.text('Summary', margin, finalY + 10);
        
        doc.setFontSize(10);
        doc.text(`Total Bookings: ${filteredBookings.length}`, margin, finalY + 20);
        doc.text(`Total Revenue: PKR ${stats.totalRevenue.toLocaleString()}`, margin, finalY + 28);
        doc.text(`Total Profit: PKR ${stats.totalProfit.toLocaleString()}`, margin, finalY + 36);
        
        // Add footer
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(
          `Car Rental Admin System • Generated on ${new Date().toLocaleDateString()}`,
          doc.internal.pageSize.width / 2,
          doc.internal.pageSize.height - 5,
          { align: 'center' }
        );
        
        // Save the PDF
        const fileName = `bookings-report-${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);
      }).catch(error => {
        console.error('Error loading autoTable:', error);
        // Fallback: Simple PDF without table
        doc.setFontSize(12);
        doc.setTextColor(40, 40, 40);
        doc.text('Bookings Report', 14, yPos);
        yPos += 10;
        
        // Create a simple table manually with optimized layout
        const simpleHeaders = ['No.', 'Customer', 'Email', 'Phone', 'Vehicle', 'Total'];
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        
        // Calculate positions for balanced layout
        const positions = {
          no: 14,
          customer: 25,
          email: 70,
          phone: 130,
          vehicle: 160,
          total: 220
        };
        
        // Headers
        doc.text(simpleHeaders[0], positions.no, yPos);
        doc.text(simpleHeaders[1], positions.customer, yPos);
        doc.text(simpleHeaders[2], positions.email, yPos);
        doc.text(simpleHeaders[3], positions.phone, yPos);
        doc.text(simpleHeaders[4], positions.vehicle, yPos);
        doc.text(simpleHeaders[5], positions.total, yPos);
        
        yPos += 8;
        doc.setDrawColor(200, 200, 200);
        doc.line(14, yPos, 280, yPos);
        yPos += 6;
        
        // Data rows
        doc.setFontSize(8);
        doc.setTextColor(40, 40, 40);
        
        filteredBookings.forEach((booking, index) => {
          if (yPos > 180) {
            doc.addPage();
            yPos = 20;
            // Headers for new page
            doc.setFontSize(9);
            doc.setTextColor(100, 100, 100);
            doc.text(simpleHeaders[0], positions.no, yPos);
            doc.text(simpleHeaders[1], positions.customer, yPos);
            doc.text(simpleHeaders[2], positions.email, yPos);
            doc.text(simpleHeaders[3], positions.phone, yPos);
            doc.text(simpleHeaders[4], positions.vehicle, yPos);
            doc.text(simpleHeaders[5], positions.total, yPos);
            yPos += 8;
            doc.line(14, yPos, 280, yPos);
            yPos += 6;
            doc.setFontSize(8);
            doc.setTextColor(40, 40, 40);
          }
          
          const vehicleInfo = booking.vehicleId 
            ? `${booking.vehicleId.make || ''} ${booking.vehicleId.model || ''}`.trim()
            : 'N/A';
          
          doc.text(`${index + 1}.`, positions.no, yPos);
          doc.text((booking.name || 'N/A').substring(0, 15), positions.customer, yPos); // Limit length
          doc.text((booking.email || 'N/A').substring(0, 20), positions.email, yPos); // Limit length
          doc.text(booking.phone || 'N/A', positions.phone, yPos);
          doc.text(vehicleInfo.substring(0, 25), positions.vehicle, yPos); // Limit length
          doc.text(`PKR ${(booking.totalPrice || 0).toLocaleString()}`, positions.total, yPos);
          yPos += 8;
        });
        
        // Add summary
        doc.setFontSize(10);
        doc.setTextColor(40, 40, 40);
        doc.text('Summary:', 14, yPos + 10);
        doc.text(`Total Bookings: ${filteredBookings.length}`, 14, yPos + 20);
        doc.text(`Total Revenue: PKR ${stats.totalRevenue.toLocaleString()}`, 14, yPos + 30);
        
        const fileName = `bookings-report-simple-${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);
      });
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF report. Please try again or check the console for details.');
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <a 
                href="/admin/dashboard" 
                className="p-2 hover:bg-blue-500/20 rounded-xl transition-all duration-200 group"
              >
                <ChevronLeft className="h-5 w-5 text-white group-hover:-translate-x-1 transition-transform" />
              </a>
              <div>
                <h1 className="text-2xl font-bold">Bookings Management</h1>
                <p className="text-blue-100 text-sm mt-1">
                  Manage and track all vehicle bookings
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={load}
                className="px-3 py-2 bg-white/20 text-white rounded-lg text-sm font-medium hover:bg-white/30 transition-all flex items-center gap-2 backdrop-blur-sm"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
              <button
                onClick={exportBookingsPDF}
                className="px-3 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-sm hover:shadow-md"
              >
                <Download size={16} />
                Export PDF
              </button>
              <button
                onClick={handleAddBookingClick}
                className="px-4 py-2 bg-white text-blue-600 rounded-lg text-sm font-medium hover:shadow-lg hover:shadow-white/20 transition-all flex items-center gap-2 font-semibold"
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
          <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                <div className="text-2xl lg:text-3xl font-bold text-gray-900 mt-2">
                  {stats.total}
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                <Calendar className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-green-100 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <div className="text-2xl lg:text-3xl font-bold text-gray-900 mt-2">
                  {formatCurrency(stats.totalRevenue)}
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-purple-100 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Confirmed</p>
                <div className="text-2xl lg:text-3xl font-bold text-gray-900 mt-2">
                  {stats.confirmed}
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  {stats.pendingLegacy} pending • {stats.cancelled} cancelled
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-amber-100 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Profit</p>
                <div className="text-2xl lg:text-3xl font-bold text-gray-900 mt-2">
                  {formatCurrency(stats.totalProfit)}
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Filter className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Filter Bookings</h3>
                <p className="text-sm text-gray-500">Search and filter by various criteria</p>
              </div>
            </div>
            
            <div className="w-full lg:w-auto">
              {/* Mobile Filter Toggle */}
              <div className="lg:hidden mb-3">
                <button
                  onClick={() => setShowMobileFilters(!showMobileFilters)}
                  className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  <span>Filter Options</span>
                  {showMobileFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>

              {/* Search and Filters */}
              <div className="space-y-3 sm:space-y-0 sm:flex sm:items-center sm:gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name, email, phone, or vehicle..."
                    className="pl-10 pr-4 py-2.5 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>
                
                {/* Status Filters - Desktop */}
                <div className="hidden lg:flex gap-2">
                  <button
                    onClick={() => setStatusFilter('all')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                      statusFilter === 'all' 
                        ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-transparent'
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
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                          statusFilter === option.value 
                            ? `${option.color} border` 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-transparent'
                        }`}
                      >
                        <Icon size={16} />
                        <span>{option.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Date Range Filter */}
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
                            ? 'bg-blue-100 text-blue-700 border border-blue-200' 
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
                                ? `${option.color} border` 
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
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-lg">
          <div className="p-6 border-b border-gray-200">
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
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
              <p className="mt-3 text-gray-600">Loading bookings...</p>
            </div>
          )}

          {/* Bookings Grid/List */}
          <div className="divide-y divide-gray-200">
            {filteredBookings.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <Calendar className="h-10 w-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings found</h3>
                <p className="text-gray-600 max-w-md mx-auto mb-6">
                  {searchQuery || statusFilter !== 'all' || dateRangeFilter.startDate || dateRangeFilter.endDate
                    ? 'Try adjusting your search or filter criteria'
                    : 'No bookings have been created yet. Start by adding your first booking.'}
                </p>
                {!searchQuery && statusFilter === 'all' && !dateRangeFilter.startDate && !dateRangeFilter.endDate && (
                  <button
                    onClick={handleAddBookingClick}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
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
                  <div key={booking._id} className="p-6 hover:bg-gray-50 transition-colors group relative">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                      {/* Booking Info */}
                      <div className="flex-1">
                        <div className="flex items-start gap-4">
                          <div className={`p-3 rounded-xl ${statusColor} border flex-shrink-0`}>
                            <StatusIcon className="h-6 w-6" />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-4">
                              <h4 className="font-semibold text-gray-900 truncate">{booking.name}</h4>
                              <div className="flex items-center gap-3 flex-wrap">
                                {booking.email && (
                                  <span className="text-sm text-gray-500 flex items-center gap-1">
                                    <Mail size={14} />
                                    <span className="truncate">{booking.email}</span>
                                  </span>
                                )}
                                {booking.phone && (
                                  <span className="text-sm text-gray-500 flex items-center gap-1">
                                    <Phone size={14} />
                                    {booking.phone}
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                              <div>
                                <div className="text-sm text-gray-500">Vehicle</div>
                                <div className="font-medium text-gray-900 flex items-center gap-2 truncate">
                                  <Car size={16} className="flex-shrink-0" />
                                  <span className="truncate">
                                    {booking.vehicleId?.make} {booking.vehicleId?.model}
                                    {booking.vehicleId?.registrationNumber && ` (${booking.vehicleId.registrationNumber})`}
                                  </span>
                                </div>
                              </div>
                              
                              <div>
                                <div className="text-sm text-gray-500">Booking Period</div>
                                <div className="font-medium text-gray-900 flex items-center gap-2">
                                  <Calendar size={16} className="flex-shrink-0" />
                                  <span>{formatDate(booking.startDate)} → {formatDate(booking.endDate)}</span>
                                </div>
                              </div>
                              
                              <div>
                                <div className="text-sm text-gray-500">Duration</div>
                                <div className="font-medium text-gray-900 flex items-center gap-2">
                                  <Clock size={16} className="flex-shrink-0" />
                                  <span>{booking.durationAmount ? `${booking.durationAmount} ${booking.durationUnit}` : 'Not specified'}</span>
                                </div>
                              </div>

                              <div>
                                <div className="text-sm text-gray-500">Created</div>
                                <div className="font-medium text-gray-900 flex items-center gap-2">
                                  <Calendar size={16} className="flex-shrink-0" />
                                  <span>{formatDate(booking.createdAt)}</span>
                                </div>
                              </div>
                            </div>
                            
                            {booking.adminNote && (
                              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                                <div className="text-sm text-gray-500">Admin Note</div>
                                <div className="text-sm text-gray-700 line-clamp-2">{booking.adminNote}</div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {/* Actions and Totals */}
                      <div className="lg:text-right lg:min-w-48">
                        <div className="mb-4">
                          <div className="text-xl lg:text-2xl font-bold text-gray-900">
                            {formatCurrency(booking.totalPrice || 0)}
                          </div>
                          {booking.profit && (
                            <div className="text-sm text-green-600 font-medium">
                              Profit: {formatCurrency(booking.profit)}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-center justify-end gap-3">
                          <div className="relative">
                            <select 
                              value={booking.status} 
                              onChange={(e) => updateStatus(booking._id, e.target.value)} 
                              className={`px-3 py-1.5 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full sm:w-auto appearance-none ${statusColor} border`}
                            >
                              {STATUS_OPTIONS.map(option => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </div>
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
        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full mb-3">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-sm text-gray-600">Real-time updates</span>
          </div>
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} CarRental Admin Dashboard • 
            <span className="mx-2">•</span>
            All prices in PKR • 
            <span className="mx-2">•</span>
            Showing newest bookings first • 
            <span className="mx-2">•</span>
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                          {vehicle.make} {vehicle.model} - {vehicle.registrationNumber || vehicle.plateNumber}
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

                  {/* Status - Admin can choose any status */}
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
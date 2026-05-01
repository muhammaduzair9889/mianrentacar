'use client'
import { useEffect, useState } from 'react'
import CarForm from '../../../../components/admin/CarForm'
import ProtectedAdmin from '../../../../components/ProtectedAdmin'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { createPortal } from 'react-dom'

function AdminCarsContent() {
  const [cars, setCars] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState<any | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)
  const [popupMessage, setPopupMessage] = useState('')
  const [popupTimeout, setPopupTimeout] = useState<NodeJS.Timeout | null>(null)

  // Theme colors matching homepage
  const theme = {
    primary: "#2563eb",
    secondary: "#3b82f6",
    accent: "#60a5fa",
    background: "#f8fafc",
    border: "#dbeafe",
    textPrimary: "#1e293b",
    textSecondary: "#64748b",
  }

  async function load() {
    setLoading(true)
    try {
      const res = await fetch('/api/cars')
      const json = await res.json()
      setCars(json.data || [])
    } catch (err) {
      console.error('Failed to load cars:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleEdit = (car: any) => setEditing(car)
  
  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/admin/cars/${id}`, { method: 'DELETE' })
      // Don't call load() here - wait for success message to finish
      setDeleteConfirm(null)
      showSuccessMessage('Vehicle deleted successfully!')
    } catch (err) {
      console.error('Failed to delete car:', err)
    }
  }

  const showSuccessMessage = (message: string) => {
    // Clear any existing timeout
    if (popupTimeout) {
      clearTimeout(popupTimeout)
    }
    
    setPopupMessage(message)
    setShowSuccessPopup(true)
    
    // Set timeout for 5 seconds
    const timeout = setTimeout(() => {
      setShowSuccessPopup(false)
      // Load fresh data after popup closes
      load()
    }, 5000)
    
    setPopupTimeout(timeout)
  }

  const handleSaved = () => { 
    setEditing(null); 
    showSuccessMessage('Vehicle added successfully!')
    // Don't call load() here - it will be called after popup closes
  }

  const handleUpdated = () => {
    setEditing(null)
    showSuccessMessage('Vehicle updated successfully!')
    // Don't call load() here - it will be called after popup closes
  }

  const handleCancel = () => {
    setEditing(null)
  }

  // Success Popup Component
  const SuccessPopup = () => {
    if (typeof window === 'undefined') return null
    
    return createPortal(
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center sm:p-0"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/30 backdrop-blur-sm"
          onClick={() => {
            setShowSuccessPopup(false)
            if (popupTimeout) {
              clearTimeout(popupTimeout)
            }
            load() // Load data when popup is manually closed
          }}
        />
        
        {/* Popup Card */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
          style={{ borderColor: theme.border, borderWidth: '1px' }}
        >
          {/* Success Header */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-center text-white">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <svg 
                className="w-8 h-8" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24" 
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-xl font-bold mb-2">Success!</h3>
            <p className="text-green-100">{popupMessage}</p>
          </div>
          
          {/* Popup Body */}
          <div className="p-6 text-center">
            <div className="flex justify-center space-x-3">
              <button
                onClick={() => {
                  setShowSuccessPopup(false)
                  if (popupTimeout) {
                    clearTimeout(popupTimeout)
                  }
                  load() // Load data when popup is manually closed
                }}
                className="px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
                style={{ 
                  backgroundColor: theme.primary,
                  color: 'white'
                }}
              >
                OK
              </button>
            </div>
            
            {/* Countdown - Increased to 5 seconds */}
            <div className="mt-6">
              <div className="h-1 w-full bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: '100%' }}
                  animate={{ width: '0%' }}
                  transition={{ duration: 5, ease: "linear" }}
                  className="h-full"
                  style={{ backgroundColor: theme.primary }}
                />
              </div>
              <p className="text-xs mt-2" style={{ color: theme.textSecondary }}>
                Auto-closing in 5 seconds...
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>,
      document.body
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-100 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section with 3 Cards Layout */}
        <div className="mb-8">
          {/* Main Title Card - Centered */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
            <div className="bg-white rounded-2xl shadow-lg p-6 border text-center"
              style={{ borderColor: theme.border }}>
              <div className="inline-block px-4 py-2 rounded-full text-sm font-semibold mb-3"
                style={{ 
                  backgroundColor: theme.primary + '15',
                  color: theme.primary 
                }}>
                Fleet Management
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: theme.textPrimary }}>
                Car <span style={{ color: theme.primary }}>Management</span>
              </h1>
              <p className="text-lg" style={{ color: theme.textSecondary }}>
                Manage your vehicle fleet efficiently
              </p>
            </div>
          </motion.div>

          {/* Action Cards - Side by Side */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8"
          >
            {/* Back Button Card */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border hover:shadow-xl transition-all duration-300"
              style={{ borderColor: theme.border }}>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: theme.background }}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"
                    style={{ color: theme.primary }}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold" style={{ color: theme.textPrimary }}>
                    Back to Dashboard
                  </h3>
                  <p className="text-sm mt-1" style={{ color: theme.textSecondary }}>
                    Return to admin dashboard
                  </p>
                </div>
                <Link 
                  href="/admin/dashboard" 
                  className="px-6 py-3 rounded-xl font-medium hover:shadow-md transition-all whitespace-nowrap"
                  style={{ 
                    backgroundColor: theme.background,
                    color: theme.textPrimary,
                    border: `1px solid ${theme.border}`
                  }}
                >
                  Go Back
                </Link>
              </div>
            </div>

            {/* Add New Car Button Card */}
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl shadow-lg p-6 border hover:shadow-xl transition-all duration-300 text-white">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">
                    Add New Vehicle
                  </h3>
                  <p className="text-sm mt-1 text-blue-100">
                    Add a new car to your fleet
                  </p>
                </div>
                <Link 
                  href="/admin/dashboard/cars/new" 
                  className="px-8 py-3 bg-white font-semibold rounded-xl hover:shadow-xl transition-all duration-300 whitespace-nowrap"
                  style={{ color: theme.primary }}
                >
                  Add Car
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
          >
            <div className="bg-white rounded-xl p-5 shadow border" style={{ borderColor: theme.border }}>
              <div className="text-2xl font-bold" style={{ color: theme.primary }}>{cars.length}</div>
              <div className="text-sm" style={{ color: theme.textSecondary }}>Total Vehicles</div>
            </div>
            <div className="bg-white rounded-xl p-5 shadow border" style={{ borderColor: theme.border }}>
              <div className="text-2xl font-bold" style={{ color: theme.primary }}>
                {cars.filter(c => c.available === true).length}
              </div>
              <div className="text-sm" style={{ color: theme.textSecondary }}>Available Now</div>
            </div>
            <div className="bg-white rounded-xl p-5 shadow border" style={{ borderColor: theme.border }}>
              <div className="text-2xl font-bold" style={{ color: theme.primary }}>
                PKR {cars.reduce((sum, car) => sum + (car.pricePerDay || 0), 0).toLocaleString()}
              </div>
              <div className="text-sm" style={{ color: theme.textSecondary }}>Daily Revenue Potential</div>
            </div>
            <div className="bg-white rounded-xl p-5 shadow border" style={{ borderColor: theme.border }}>
              <div className="text-2xl font-bold" style={{ color: theme.primary }}>
                {new Set(cars.map(c => c.make)).size}
              </div>
              <div className="text-sm" style={{ color: theme.textSecondary }}>Brands</div>
            </div>
          </motion.div>
        </div>

        {/* Main Content */}
        <div className="mb-8">
          {/* Cars Grid */}
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: theme.primary }}></div>
            </div>
          ) : cars.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-lg p-12 text-center border"
              style={{ borderColor: theme.border }}
            >
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
                style={{ backgroundColor: theme.primary + '15' }}>
                <svg className="w-10 h-10" style={{ color: theme.primary }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: theme.textPrimary }}>No Vehicles Found</h3>
              <p className="mb-6" style={{ color: theme.textSecondary }}>Add your first vehicle to get started</p>
              <Link 
                href="/admin/dashboard/cars/new" 
                className="inline-flex items-center gap-2 px-6 py-3 font-semibold rounded-xl hover:shadow-xl transition-all"
                style={{ 
                  backgroundColor: theme.primary,
                  color: 'white'
                }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Add Your First Vehicle
              </Link>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold" style={{ color: theme.textPrimary }}>
                  Your Fleet ({cars.length} vehicles)
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-sm px-3 py-1 rounded-full"
                    style={{ 
                      backgroundColor: theme.primary + '15',
                      color: theme.primary 
                    }}>
                    Click Edit to modify any vehicle
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                  {cars.map((car, index) => (
                    <motion.div
                      key={car._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="bg-white rounded-2xl shadow-lg border overflow-hidden hover:shadow-xl transition-all duration-300 group"
                      style={{ borderColor: theme.border }}
                    >
                      {/* Car Image */}
                      <div className="relative h-48 overflow-hidden">
                        <img 
                          src={car.imageUrl || '/placeholder-car.jpg'} 
                          alt={car.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${car.available === false ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {car.available === false ? 'Not Available' : 'Available'}
                          </span>
                        </div>
                        <div className="absolute top-3 right-3">
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/90 backdrop-blur-sm"
                            style={{ color: theme.textPrimary }}>
                            {car.year}
                          </span>
                        </div>
                      </div>

                      {/* Car Details */}
                      <div className="p-5">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-bold text-lg" style={{ color: theme.textPrimary }}>
                              {car.name}
                            </h3>
                            <p className="text-sm" style={{ color: theme.textSecondary }}>
                              {car.make} • {car.model}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-lg" style={{ color: theme.primary }}>
                              PKR {car.pricePerDay?.toLocaleString()}
                            </div>
                            <p className="text-xs" style={{ color: theme.textSecondary }}>per day</p>
                          </div>
                        </div>

                        {/* Car Specs */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          <span className="px-3 py-1 rounded-lg text-xs font-medium"
                            style={{ 
                              backgroundColor: theme.background,
                              color: theme.textSecondary
                            }}>
                            {car.transmission}
                          </span>
                          <span className="px-3 py-1 rounded-lg text-xs font-medium"
                            style={{ 
                              backgroundColor: theme.background,
                              color: theme.textSecondary
                            }}>
                            {car.fuelType}
                          </span>
                          <span className="px-3 py-1 rounded-lg text-xs font-medium"
                            style={{ 
                              backgroundColor: theme.background,
                              color: theme.textSecondary
                            }}>
                            {car.seats} Seats
                          </span>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleEdit(car)}
                            className="flex-1 px-4 py-2.5 rounded-xl font-medium hover:shadow-md transition-all flex items-center justify-center gap-2"
                            style={{ 
                              backgroundColor: theme.background,
                              color: theme.textPrimary,
                              border: `1px solid ${theme.border}`
                            }}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                          </button>
                          
                          <button 
                            onClick={() => setDeleteConfirm(car._id)}
                            className="px-4 py-2.5 rounded-xl font-medium hover:shadow-md transition-all flex items-center gap-2"
                            style={{ 
                              backgroundColor: '#fee2e2',
                              color: '#dc2626',
                              border: '1px solid #fecaca'
                            }}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </div>

        {/* Edit Form Modal */}
        <AnimatePresence>
          {editing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
              onClick={() => setEditing(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
                onClick={e => e.stopPropagation()}
                style={{ borderColor: theme.border, borderWidth: '1px' }}
              >
                {/* Modal Header */}
                <div className="sticky top-0 z-10 bg-white p-6 border-b rounded-t-3xl"
                  style={{ borderColor: theme.border }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold" style={{ color: theme.textPrimary }}>
                        Edit Vehicle: {editing.make} {editing.model}
                      </h2>
                      <p className="text-sm mt-1" style={{ color: theme.textSecondary }}>
                        Update the vehicle details below
                      </p>
                    </div>
                    <button
                      onClick={() => setEditing(null)}
                      className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Modal Content */}
                <div className="p-6">
                  <CarForm 
                    car={editing} 
                    onSaved={handleSaved} 
                    onUpdated={handleUpdated}
                    onCancel={handleCancel} 
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {deleteConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
              onClick={() => setDeleteConfirm(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
                onClick={e => e.stopPropagation()}
                style={{ borderColor: theme.border, borderWidth: '1px' }}
              >
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                    <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold mb-2" style={{ color: theme.textPrimary }}>
                    Delete Vehicle?
                  </h3>
                  <p className="mb-6" style={{ color: theme.textSecondary }}>
                    This action cannot be undone. The vehicle will be permanently removed from your fleet.
                  </p>
                  <div className="flex gap-3 justify-center">
                    <button
                      onClick={() => setDeleteConfirm(null)}
                      className="px-6 py-3 rounded-xl font-medium hover:shadow-md transition-all"
                      style={{ 
                        backgroundColor: theme.background,
                        color: theme.textPrimary,
                        border: `1px solid ${theme.border}`
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleDelete(deleteConfirm)}
                      className="px-6 py-3 rounded-xl font-semibold hover:shadow-xl transition-all"
                      style={{ 
                        backgroundColor: '#dc2626',
                        color: 'white'
                      }}
                    >
                      Delete Vehicle
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Help Section */}
        {/* <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-3xl p-6 md:p-8 text-white shadow-2xl"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex-1">
              <h3 className="text-xl md:text-2xl font-bold mb-2">
                Need Help Managing Your Fleet?
              </h3>
              <p className="text-blue-100">
                Our support team is available 24/7 to assist you with fleet management.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => window.open('/admin/support', '_blank')}
                className="px-6 py-3 bg-white text-blue-600 font-bold rounded-xl hover:shadow-xl transition-all"
              >
                Get Support
              </button>
              <button
                onClick={() => window.open('/admin/guide', '_blank')}
                className="px-6 py-3 bg-transparent border-2 border-white text-white font-bold rounded-xl hover:bg-white/10 transition-all"
              >
                View Guide
              </button>
            </div>
          </div>
        </motion.div> */}

        {/* Footer Note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-8 text-center"
        >
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full mb-3"
            style={{ 
              backgroundColor: theme.primary + '10',
              color: theme.textSecondary
            }}>
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-sm">Live Support Available 24/7</span>
          </div>
          <p className="text-sm" style={{ color: theme.textSecondary }}>
            © 2025 Uzair. Powered by innovation. All Rights Reserved. | 
            <span className="mx-2">•</span>
            Secure Data Management
            <span className="mx-2">•</span>
            Admin Car Rental
          </p>
        </motion.div>
      </div>

      {/* Success Popup */}
      {showSuccessPopup && <SuccessPopup />}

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
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  )
}

export default function AdminCarsPage() {
  return (
    <ProtectedAdmin allowedRoles={['admin']}>
      <AdminCarsContent />
    </ProtectedAdmin>
  )
}
'use client'
import { useRouter } from 'next/navigation'
import CarForm from '../../../../../components/admin/CarForm'
import ProtectedAdmin from '../../../../../components/ProtectedAdmin'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { createPortal } from 'react-dom'

function NewCarPage() {
  const router = useRouter()
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)
  const [popupMessage, setPopupMessage] = useState('')
  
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

  const handleCarSaved = () => {
    setPopupMessage('Car added successfully!')
    setShowSuccessPopup(true)
    
    // Auto-hide popup after 3 seconds and redirect
    setTimeout(() => {
      setShowSuccessPopup(false)
      router.push('/admin/dashboard/cars')
    }, 3000)
  }

  const handleCarUpdated = () => {
    setPopupMessage('Car updated successfully!')
    setShowSuccessPopup(true)
    
    // Auto-hide popup after 3 seconds and redirect
    setTimeout(() => {
      setShowSuccessPopup(false)
      router.push('/admin/dashboard/cars')
    }, 3000)
  }

  // Success Popup Component
  const SuccessPopup = () => {
    if (typeof window === 'undefined') return null
    
    return createPortal(
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setShowSuccessPopup(false)}
        />
        
        {/* Popup Card */}
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
          style={{ borderColor: theme.border, borderWidth: '1px' }}
        >
          {/* Gradient Header */}
          <div 
            className="bg-gradient-to-r from-blue-600 to-cyan-600 p-6 text-center"
          >
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <svg 
                className="w-10 h-10 text-white" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24" 
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Success!</h3>
            <p className="text-blue-100">{popupMessage}</p>
          </div>
          
          {/* Popup Body */}
          <div className="p-6 text-center">
            <p className="mb-6" style={{ color: theme.textSecondary }}>
              The vehicle has been saved to your fleet. You'll be redirected to the vehicles list.
            </p>
            
            <div className="flex justify-center space-x-3">
              <button
                onClick={() => router.push('/admin/dashboard/cars')}
                className="px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
                style={{ 
                  backgroundColor: theme.primary,
                  color: 'white'
                }}
              >
                Go to Vehicles
              </button>
              <button
                onClick={() => setShowSuccessPopup(false)}
                className="px-6 py-3 rounded-xl font-medium hover:shadow-md transition-all"
                style={{ 
                  backgroundColor: theme.background,
                  color: theme.textPrimary,
                  border: `1px solid ${theme.border}`
                }}
              >
                Stay Here
              </button>
            </div>
            
            {/* Countdown */}
            <div className="mt-6">
              <div className="h-1 w-full bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: '100%' }}
                  animate={{ width: '0%' }}
                  transition={{ duration: 3, ease: "linear" }}
                  className="h-full"
                  style={{ backgroundColor: theme.primary }}
                />
              </div>
              <p className="text-xs mt-2" style={{ color: theme.textSecondary }}>
                Redirecting in 3 seconds...
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>,
      document.body
    )
  }

  return (
    <ProtectedAdmin>
      <div className="min-h-screen bg-gray-50">
        {/* Animated Background Elements - Same as homepage */}
        <div className="fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-100 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <div className="text-center mb-6">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="inline-block px-4 py-2 rounded-full text-sm font-semibold mb-3"
                style={{ 
                  backgroundColor: theme.primary + '15',
                  color: theme.primary 
                }}
              >
                Vehicle Management
              </motion.div>
              <motion.h1
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-3xl md:text-4xl font-bold mb-3"
                style={{ color: theme.textPrimary }}
              >
                Add New <span style={{ color: theme.primary }}>Vehicle</span>
              </motion.h1>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="text-lg"
                style={{ color: theme.textSecondary }}
              >
                Fill in the details to add a new vehicle to your fleet
              </motion.p>
            </div>

            {/* Quick Actions Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="bg-white rounded-2xl shadow-lg p-4 border mb-6"
              style={{ borderColor: theme.border }}
            >
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: theme.background }}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"
                      style={{ color: theme.primary }}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold" style={{ color: theme.textPrimary }}>
                      Fleet Management
                    </h3>
                    <p className="text-sm" style={{ color: theme.textSecondary }}>
                      Add, edit, and manage your vehicles
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => router.push('/admin/dashboard/cars')}
                    className="px-5 py-2.5 rounded-xl font-medium hover:shadow-md transition-all"
                    style={{ 
                      backgroundColor: theme.background,
                      color: theme.textPrimary,
                      border: `1px solid ${theme.border}`
                    }}
                  >
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                      </svg>
                      Back to Vehicles
                    </span>
                  </button>
                  
                  <button
                    onClick={() => router.push('/admin/dashboard')}
                    className="px-5 py-2.5 rounded-xl font-medium hover:shadow-md transition-all"
                    style={{ 
                      backgroundColor: theme.primary,
                      color: 'white'
                    }}
                  >
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                      </svg>
                      Dashboard
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mb-8"
          >
            {/* Stats/Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-2xl p-6 shadow-lg border"
                style={{ borderColor: theme.border }}>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: theme.primary + '15' }}>
                    <span className="text-xl">📝</span>
                  </div>
                  <div>
                    <h4 className="font-semibold" style={{ color: theme.textPrimary }}>
                      Complete Information
                    </h4>
                    <p className="text-sm mt-1" style={{ color: theme.textSecondary }}>
                      Fill all required fields
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-2xl p-6 shadow-lg border"
                style={{ borderColor: theme.border }}>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: theme.primary + '15' }}>
                    <span className="text-xl">💰</span>
                  </div>
                  <div>
                    <h4 className="font-semibold" style={{ color: theme.textPrimary }}>
                      PKR Pricing
                    </h4>
                    <p className="text-sm mt-1" style={{ color: theme.textSecondary }}>
                      Set competitive rates in Pakistani Rupees
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-2xl p-6 shadow-lg border"
                style={{ borderColor: theme.border }}>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: theme.primary + '15' }}>
                    <span className="text-xl">🖼️</span>
                  </div>
                  <div>
                    <h4 className="font-semibold" style={{ color: theme.textPrimary }}>
                      High-Quality Images
                    </h4>
                    <p className="text-sm mt-1" style={{ color: theme.textSecondary }}>
                      Upload clear vehicle photos
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Container */}
            <div className="bg-white rounded-3xl shadow-2xl border overflow-hidden"
              style={{ borderColor: theme.border }}>
              {/* Form Header */}
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 border-b"
                style={{ borderColor: theme.border }}>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold" style={{ color: theme.textPrimary }}>
                      Vehicle Details Form
                    </h2>
                    <p className="text-sm mt-1 flex items-center gap-2" style={{ color: theme.textSecondary }}>
                      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                      All changes are auto-saved
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="px-4 py-2 rounded-full text-sm font-medium"
                      style={{ 
                        backgroundColor: theme.primary + '20',
                        color: theme.primary 
                      }}>
                      Step-by-Step Guide
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Content */}
              <CarForm 
                onSaved={handleCarSaved} 
                onUpdated={handleCarUpdated}
                onCancel={() => router.push('/admin/dashboard/cars')} 
              />
            </div>
          </motion.div>

          {/* Help Section */}
          {/* <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-3xl p-6 md:p-8 text-white shadow-2xl"
          >
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex-1">
                <h3 className="text-xl md:text-2xl font-bold mb-2">
                  Need Help Adding a Vehicle?
                </h3>
                <p className="text-blue-100">
                  Our support team is available 24/7 to assist you with adding new vehicles to your fleet.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => router.push('/admin/support')}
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
            transition={{ duration: 0.5, delay: 0.7 }}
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

        {/* Show Success Popup */}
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
    </ProtectedAdmin>
  )
}

export default NewCarPage
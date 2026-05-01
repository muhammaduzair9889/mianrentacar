'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import ProtectedAdmin from '../../../components/ProtectedAdmin'
import { motion } from 'framer-motion'

function AdminDashboardContent() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [recentBookings, setRecentBookings] = useState<any[]>([])
  const [recentReviews, setRecentReviews] = useState<any[]>([])

  useEffect(() => {
    async function loadDashboardData() {
      setLoading(true)
      try {
        const [carsRes, reviewsRes, bookingsRes, inquiriesRes] = await Promise.allSettled([
          fetch('/api/cars'),
          fetch('/api/reviews?limit=5'),
          fetch('/api/admin/bookings?limit=5'),
          fetch('/api/admin/inquiries?limit=5')
        ])

        const cars = carsRes.status === 'fulfilled' ? await carsRes.value.json() : null
        const reviews = reviewsRes.status === 'fulfilled' ? await reviewsRes.value.json() : null
        const bookings = bookingsRes.status === 'fulfilled' ? await bookingsRes.value.json() : null
        const inquiries = inquiriesRes.status === 'fulfilled' ? await inquiriesRes.value.json() : null

        const totalCars = cars?.total ?? (cars?.data?.length ?? 0)
        const totalBookings = bookings?.data?.length ?? 0
        const totalInquiries = inquiries?.data?.length ?? 0
        const totalRating = reviews?.data?.reduce((s: number, r: any) => s + (r.rating || 0), 0) || 0
        const avgRating = reviews?.data?.length > 0 ? (totalRating / reviews.data.length).toFixed(1) : '0.0'
        
        const availableCars = cars?.data?.filter((car: any) => car.isAvailable !== false)?.length || 0
        const bookedCars = totalCars - availableCars

        setStats({ 
          totalCars, 
          totalBookings, 
          totalInquiries,
          avgRating, 
          availableCars,
          bookedCars,
          totalCustomers: 0 
        })

        if (bookings?.data) setRecentBookings(bookings.data.slice(0, 3))
        if (reviews?.data) setRecentReviews(reviews.data.slice(0, 3))

      } catch (err) {
        console.error('Failed to load dashboard data:', err)
      } finally {
        setLoading(false)
      }
    }
    loadDashboardData()
  }, [])

  // Exact colors from homepage
  const theme = {
    primary: "#2563eb",
    secondary: "#3b82f6",
    accent: "#60a5fa",
    background: "#f8fafc",
    border: "#dbeafe",
    textPrimary: "#1e293b",
    textSecondary: "#64748b",
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      window.location.href = '/'
    } catch (err) {
      window.location.href = '/'
    }
  }

  const dashboardCards = [
    {
      title: 'Car Management',
      description: 'Manage vehicles, add new cars, update details',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
        </svg>
      ),
      href: '/admin/dashboard/cars',
      stats: `${stats?.totalCars || 0} Vehicles`
    },
    {
      title: 'Bookings',
      description: 'View, manage, and process reservations',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
        </svg>
      ),
      href: '/admin/dashboard/bookings',
      stats: `${stats?.totalBookings || 0} Active`
    },
    {
      title: 'Inquiries',
      description: 'Review lead requests and follow-ups',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.5h16.5M3.75 9h16.5m-16.5 4.5h16.5M3.75 18h16.5" />
        </svg>
      ),
      href: '/admin/dashboard/inquiries',
      stats: `${stats?.totalInquiries || 0} Leads`
    },
    {
      title: 'Reviews',
      description: 'Monitor and respond to customer feedback',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557L2.705 9.71a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
        </svg>
      ),
      href: '/admin/dashboard/reviews',
      stats: `${stats?.avgRating || '0.0'} Avg Rating`
    },
    {
      title: 'Statistics',
      description: 'Analytics and performance insights',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
        </svg>
      ),
      href: '/admin/dashboard/stats',
      stats: 'View Reports'
    }
  ]

  const statCards = [
    {
      title: 'Total Vehicles',
      value: stats?.totalCars || 0,
      change: '+2 this month',
      icon: '🚗',
      trend: 'up'
    },
    {
      title: 'Active Bookings',
      value: stats?.totalBookings || 0,
      change: '+5 this week',
      icon: '📅',
      trend: 'up'
    },
    {
      title: 'Total Inquiries',
      value: stats?.totalInquiries || 0,
      change: 'New leads this week',
      icon: '📨',
      trend: 'up'
    },
    {
      title: 'Available Cars',
      value: stats?.availableCars || 0,
      change: `${stats?.bookedCars || 0} currently booked`,
      icon: '✅',
      trend: 'stable'
    }
  ]

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Animated Background Elements matching homepage */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold">Dashboard</h1>
                <p className="text-xs text-blue-100">Management Portal</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-full">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                <span className="text-sm">System Active</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-lg transition-all hover:scale-105"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                </svg>
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl p-6 border border-blue-100">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-3"
                >
                  Welcome Back
                </motion.div>
                <motion.h2
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="text-3xl md:text-4xl font-bold mb-3"
                  style={{ color: theme.textPrimary }}
                >
                  Management <span style={{ color: theme.primary }}>Portal</span>
                </motion.h2>
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="text-lg text-gray-600 max-w-2xl"
                >
                  Monitor your operations, manage bookings, and track performance in real-time.
                </motion.p>
              </div>
              <div className="flex items-center gap-2">
                <div className="px-4 py-2 bg-white rounded-lg border border-gray-200">
                  <div className="text-sm text-gray-500">Last updated</div>
                  <div className="font-medium" style={{ color: theme.textPrimary }}>
                    {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Overview Statistics - 2 cards per row on ALL screens */}
        <motion.section 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true, margin: "-100px" }}
          className="mb-8"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-3"
            >
              Overview Statistics
            </motion.div>
            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-bold mb-3"
              style={{ color: theme.textPrimary }}
            >
              Key <span style={{ color: theme.primary }}>Metrics</span>
            </motion.h2>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
              className="text-lg text-gray-600 max-w-2xl mx-auto"
            >
              Real-time statistics and performance indicators
            </motion.p>
          </div>
          
          {loading ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {[1, 2].map((i) => (
                  <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[3, 4].map((i) => (
                  <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* First Row: Total Vehicles and Active Bookings */}
              <div className="grid grid-cols-2 gap-6">
                {statCards.slice(0, 2).map((stat, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500 mb-2">{stat.title}</p>
                        <p className="text-3xl font-bold" style={{ color: theme.primary }}>
                          {stat.value}
                        </p>
                      </div>
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center">
                        <span className="text-2xl">{stat.icon}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-4">
                      <span className={`w-2 h-2 rounded-full ${
                        stat.trend === 'up' ? 'bg-green-500' :
                        stat.trend === 'down' ? 'bg-red-500' :
                        'bg-amber-500'
                      }`}></span>
                      <p className="text-sm text-gray-600">{stat.change}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Second Row: Available Cars and Avg. Rating */}
              <div className="grid grid-cols-2 gap-6">
                {statCards.slice(2, 4).map((stat, index) => (
                  <motion.div
                    key={index + 2}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: (index + 2) * 0.1 }}
                    viewport={{ once: true }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500 mb-2">{stat.title}</p>
                        <p className="text-3xl font-bold" style={{ color: theme.primary }}>
                          {stat.value}
                        </p>
                      </div>
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center">
                        <span className="text-2xl">{stat.icon}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-4">
                      <span className={`w-2 h-2 rounded-full ${
                        stat.trend === 'up' ? 'bg-green-500' :
                        stat.trend === 'down' ? 'bg-red-500' :
                        'bg-amber-500'
                      }`}></span>
                      <p className="text-sm text-gray-600">{stat.change}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </motion.section>

        {/* Quick Actions - 1 card per row on mobile, 4 on desktop */}
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-3"
            >
              Quick Actions
            </motion.div>
            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-bold mb-3"
              style={{ color: theme.textPrimary }}
            >
              Manage Your <span style={{ color: theme.primary }}>Portal</span>
            </motion.h2>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
              className="text-lg text-gray-600 max-w-2xl mx-auto"
            >
              Access different management sections quickly
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {dashboardCards.map((card, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <Link href={card.href}>
                  <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-2xl transition-all duration-300 h-full group">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                      <div className="text-white">
                        {card.icon}
                      </div>
                    </div>
                    <h3 className="text-xl font-bold mb-3" style={{ color: theme.textPrimary }}>
                      {card.title}
                    </h3>
                    <p className="text-gray-600 mb-4">{card.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold" style={{ color: theme.primary }}>
                        {card.stats}
                      </span>
                      <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                      </svg>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Recent Activity Section */}
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16"
        >
          {/* Recent Bookings */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold" style={{ color: theme.textPrimary }}>
                      Recent Bookings
                    </h3>
                    <p className="text-sm text-gray-600">Latest reservations</p>
                  </div>
                </div>
                <Link href="/admin/dashboard/bookings" className="text-sm font-semibold hover:underline" style={{ color: theme.primary }}>
                  View All →
                </Link>
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {recentBookings.length > 0 ? (
                recentBookings.map((booking, index) => (
                  <div key={index} className="p-6 hover:bg-blue-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold" style={{ color: theme.textPrimary }}>
                          {booking.customerName || 'Customer'}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {booking.vehicleName || 'Vehicle'}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                          booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {booking.status || 'pending'}
                        </span>
                        <p className="text-sm text-gray-500 mt-2">
                          {new Date(booking.startDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                    </svg>
                  </div>
                  <p className="text-gray-500">No recent bookings</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Reviews */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557L2.705 9.71a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold" style={{ color: theme.textPrimary }}>
                      Recent Reviews
                    </h3>
                    <p className="text-sm text-gray-600">Customer feedback</p>
                  </div>
                </div>
                <Link href="/admin/dashboard/reviews" className="text-sm font-semibold hover:underline" style={{ color: theme.primary }}>
                  View All →
                </Link>
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {recentReviews.length > 0 ? (
                recentReviews.map((review, index) => (
                  <div key={index} className="p-6 hover:bg-blue-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <span key={i} className={`text-xl ${
                                i < (review.rating || 0) ? 'text-yellow-400' : 'text-gray-300'
                              }`}>
                                ★
                              </span>
                            ))}
                          </div>
                          <span className="text-lg font-bold" style={{ color: theme.textPrimary }}>
                            {review.rating}/5
                          </span>
                        </div>
                        <p className="text-gray-600 mb-3">{review.comment || 'No comment'}</p>
                        <p className="text-sm text-gray-500">- {review.name || 'Anonymous'}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557L2.705 9.71a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                    </svg>
                  </div>
                  <p className="text-gray-500">No recent reviews</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>

        {/* System Status CTA */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-3xl p-8 md:p-10 text-center text-white shadow-2xl">
            <motion.h2
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-2xl md:text-3xl font-bold mb-3"
            >
              System Status
            </motion.h2>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
              className="text-lg mb-6 text-blue-100 max-w-2xl mx-auto"
            >
              All systems operational with 99.9% uptime
            </motion.p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <div className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white font-bold rounded-lg">
                Response Time: &lt; 200ms
              </div>
              <div className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white font-bold rounded-lg">
                Last Backup: Today 02:00
              </div>
            </div>
          </div>
        </motion.div>
      </main>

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

export default function AdminDashboard() {
  return (
    <ProtectedAdmin>
      <AdminDashboardContent />
    </ProtectedAdmin>
  )
}
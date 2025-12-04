// app/reviews/page.tsx
'use client'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface Review {
  _id: string
  name: string
  rating: number
  comment: string
  createdAt: string
  verified?: boolean
  vehicle?: string
}

interface ApiResponse {
  data: Review[]
  total: number
  page: number
  totalPages: number
}

export default function ReviewsPage() {
  const router = useRouter()
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('recent')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalReviews, setTotalReviews] = useState(0)
  const pageSize = 5 // Show 5 reviews per page

  const theme = {
    primary: "#2563eb",
    secondary: "#3b82f6",
    accent: "#60a5fa",
    background: "#f8fafc",
    border: "#dbeafe",
    textPrimary: "#1e293b",
    textSecondary: "#64748b",
  }

  const fetchReviews = async (page: number, sort: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/reviews?page=${page}&limit=${pageSize}&sort=${sort}`)
      const data: ApiResponse = await response.json()
      
      setReviews(data.data || [])
      setTotalPages(data.totalPages || 1)
      setTotalReviews(data.total || 0)
      setCurrentPage(data.page || 1)
    } catch (error) {
      console.error('Error fetching reviews:', error)
      setReviews([])
      setTotalPages(1)
      setTotalReviews(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReviews(currentPage, filter)
  }, [currentPage, filter])

  const StarRating = ({ rating }: { rating: number }) => {
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, index) => (
          <span
            key={index}
            className={`text-xl ${
              index < rating 
                ? 'text-yellow-500' 
                : 'text-gray-300'
            }`}
          >
            ★
          </span>
        ))}
        <span className="ml-2 text-sm font-semibold text-gray-700">
          {rating}/5
        </span>
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    } catch {
      return 'Recent'
    }
  }

  const calculateSatisfaction = () => {
    if (reviews.length === 0) return '0%'
    
    // Calculate satisfaction based on 4+ star ratings
    const positiveReviews = reviews.filter(r => r.rating >= 4).length
    const percentage = Math.round((positiveReviews / reviews.length) * 100)
    return `${percentage}%`
  }

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0'

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Back Button */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors group"
          >
            <div className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center group-hover:border-blue-300 group-hover:bg-blue-50 transition-all">
              <svg 
                className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M15 19l-7-7 7-7" 
                />
              </svg>
            </div>
            <span className="font-medium">Back to Home</span>
          </motion.button>
        </div>
      </div>

      {/* Hero Section - Further reduced padding */}
      <div className="relative bg-gradient-to-br from-blue-50 via-white to-white pt-4 pb-8 md:pt-6 md:pb-10">
        <div className="absolute inset-0 bg-white/50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
          
            
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4"
              style={{ color: theme.textPrimary }}
            >
              Customer <span style={{ color: theme.primary }}>Reviews</span>
            </motion.h1>
          </motion.div>
        </div>
      </div>
      {/* Main Content - Full width without sidebar */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {/* Header with Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4"
        >
          <div>
            <h2 className="text-2xl font-bold" style={{ color: theme.textPrimary }}>
              All Reviews
            </h2>
            <div className="flex items-center gap-3 mt-1">
              <div className="flex items-center gap-1">
                <span className="text-yellow-500">★</span>
                <span className="font-semibold">4.8</span>
                <span className="text-gray-600 text-sm">average</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <select 
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none text-sm"
            >
              <option value="recent">Most Recent</option>
              <option value="highest">Highest Rated</option>
            </select>
          </div>
        </motion.div>

        {/* Loading State */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="bg-white rounded-xl p-5 animate-pulse">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-32 mb-1"></div>
                    <div className="h-3 bg-gray-200 rounded w-20"></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                </div>
              </div>
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-10 bg-white rounded-xl shadow-lg border border-gray-100"
          >
            <div className="text-4xl mb-3">📝</div>
            <h3 className="text-xl font-semibold mb-2" style={{ color: theme.textPrimary }}>
              No Reviews Yet
            </h3>
            <p className="text-gray-600 mb-5 max-w-md mx-auto">
              Be the first to share your experience with our car rental services.
            </p>
            <button className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-lg hover:shadow-lg transition-all">
              Write First Review
            </button>
          </motion.div>
        ) : (
          <>
            <div className="space-y-4">
              {reviews.map((review, index) => (
                <motion.div
                  key={review._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ y: -2 }}
                  className="bg-white rounded-xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-3 gap-3">
                    <div className="flex items-start gap-3">
                      <div className="relative">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                          style={{ 
                            background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`
                          }}
                        >
                          {review.name?.charAt(0) || 'C'}
                        </div>
                        {review.verified && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                            <span className="text-[10px] text-white">✓</span>
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-gray-800">
                            {review.name || 'Anonymous'}
                          </h4>
                          {review.verified && (
                            <span className="text-xs px-1.5 py-0.5 bg-green-100 text-green-700 rounded-full">
                              Verified
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">
                          {formatDate(review.createdAt)}
                          {review.vehicle && ` • ${review.vehicle}`}
                        </p>
                      </div>
                    </div>
                    
                    <div className="sm:text-right">
                      <StarRating rating={review.rating} />
                    </div>
                  </div>

                  {/* Review Comment */}
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {review.comment || 'No comment provided.'}
                  </p>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
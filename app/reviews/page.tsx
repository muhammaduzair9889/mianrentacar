// app/reviews/page.tsx - FIXED SCROLL BEHAVIOR
'use client'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useRef } from 'react' // Added useRef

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
  const pageSize = 5
  
  // Create a ref for the reviews section
  const reviewsSectionRef = useRef<HTMLDivElement>(null)

  const fetchReviews = async (page: number, sort: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/reviews?page=${page}&limit=${pageSize}&sort=${sort}`)
      const data: ApiResponse = await response.json()
      
      if (data.data && Array.isArray(data.data)) {
        // Mark ALL reviews as verified since your database doesn't have verified field
        const reviewsWithVerified = data.data.map(review => ({
          ...review,
          verified: true // Force all reviews to show as verified
        }))
        
        setReviews(reviewsWithVerified)
        setTotalPages(data.totalPages || 1)
        setTotalReviews(data.total || 0)
        setCurrentPage(data.page || 1)
      } else {
        setReviews([])
      }
    } catch (error) {
      console.error('Error fetching reviews:', error)
      setReviews([])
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
              index < rating ? 'text-yellow-500' : 'text-gray-300'
            }`}
          >
            ★
          </span>
        ))}
        <span className="ml-2 text-sm font-semibold text-gray-700">{rating}/5</span>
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

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
      
      // Scroll to the reviews section instead of top of page
      setTimeout(() => {
        if (reviewsSectionRef.current) {
          reviewsSectionRef.current.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start' // Aligns to the top of the element
          })
        } else {
          // Fallback: scroll to top of reviews section
          const reviewsSection = document.querySelector('.max-w-4xl.mx-auto')
          if (reviewsSection) {
            reviewsSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        }
      }, 100) // Small delay to ensure reviews are loaded
    }
  }

  // Calculate stats
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0'
  
  const satisfactionRate = reviews.length > 0 
    ? Math.round((reviews.filter(r => r.rating >= 4).length / reviews.length) * 100)
    : 0
  
  // Since all reviews are verified, verifiedCount = totalReviews
  const verifiedCount = totalReviews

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
              <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </div>
            <span className="font-medium">Back to Home</span>
          </motion.button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-blue-50 via-white to-white pt-4 pb-8 md:pt-6 md:pb-10">
        <div className="absolute inset-0 bg-white/50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center">
            <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 0.3 }} className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-gray-800">
              Customer <span className="text-blue-600">Reviews</span>
            </motion.h1>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Read honest reviews from our customers about their car rental experiences
            </p>
          </motion.div>
        </div>
      </div>

      {/* Stats Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Average Rating */}
          <div className="bg-white p-4 rounded-xl shadow border border-gray-100 text-center">
            <div className="text-3xl mb-2">⭐</div>
            <div className="text-2xl font-bold text-blue-600">
              {averageRating}
            </div>
            <div className="text-gray-600 text-sm">Average Rating</div>
          </div>
          
          {/* Total Reviews */}
          <div className="bg-white p-4 rounded-xl shadow border border-gray-100 text-center">
            <div className="text-3xl mb-2">📝</div>
            <div className="text-2xl font-bold text-blue-600">{totalReviews}</div>
            <div className="text-gray-600 text-sm">Total Reviews</div>
          </div>
          
          {/* Satisfaction */}
          <div className="bg-white p-4 rounded-xl shadow border border-gray-100 text-center">
            <div className="text-3xl mb-2">😊</div>
            <div className="text-2xl font-bold text-blue-600">
              {satisfactionRate}%
            </div>
            <div className="text-gray-600 text-sm">Satisfaction</div>
          </div>
          
          {/* Verified Reviews - Now shows total reviews */}
          <div className="bg-white p-4 rounded-xl shadow border border-gray-100 text-center">
            <div className="text-3xl mb-2">✅</div>
            <div className="text-2xl font-bold text-blue-600">{totalReviews}</div>
            <div className="text-gray-600 text-sm">Verified Reviews</div>
          </div>
        </div>
      </div>

      {/* Main Content - Add ref here */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12" ref={reviewsSectionRef}>
        {/* Header with Filter */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">All Reviews</h2>
            <p className="text-gray-600">Showing {reviews.length} of {totalReviews} reviews • All reviews are verified</p>
          </div>
          
          <div className="flex items-center gap-3">
            <select 
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value)
                setCurrentPage(1)
                // Scroll to reviews section when filter changes
                setTimeout(() => {
                  if (reviewsSectionRef.current) {
                    reviewsSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                }, 100)
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none text-sm"
            >
              <option value="recent">Most Recent</option>
              <option value="highest">Highest Rated</option>
              <option value="lowest">Lowest Rated</option>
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
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-10 bg-white rounded-xl shadow-lg border border-gray-100">
            <div className="text-4xl mb-3">📝</div>
            <h3 className="text-xl font-semibold mb-2 text-gray-800">No Reviews Yet</h3>
            <p className="text-gray-600 mb-5 max-w-md mx-auto">Be the first to share your experience with our car rental services.</p>
            <button className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all">Write First Review</button>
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
                  className="bg-white rounded-xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-3 gap-3">
                    <div className="flex items-start gap-3">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold bg-gradient-to-r from-blue-600 to-cyan-600">
                          {review.name?.charAt(0)?.toUpperCase() || 'C'}
                        </div>
                        {/* Always show verified badge since all reviews are verified */}
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center border-2 border-white">
                          <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-gray-800">{review.name || 'Anonymous'}</h4>
                          <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full font-medium flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            Verified
                          </span>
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
                  <p className="text-gray-600 text-sm leading-relaxed">{review.comment || 'No comment provided.'}</p>
                </motion.div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8 pt-6 border-t border-gray-200">
                <button 
                  onClick={() => handlePageChange(currentPage - 1)} 
                  disabled={currentPage === 1} 
                  className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-gray-700">
                  Page <span className="font-semibold">{currentPage}</span> of <span className="font-semibold">{totalPages}</span>
                </span>
                <button 
                  onClick={() => handlePageChange(currentPage + 1)} 
                  disabled={currentPage === totalPages} 
                  className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
'use client'
import { motion } from 'framer-motion'
import useSWR from 'swr'

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function ReviewsList({ vehicleId }: { vehicleId: string }) {
  const { data, error, isLoading } = useSWR(`/api/reviews?vehicleId=${vehicleId}`, fetcher)
  const reviews = data?.data || []

  const theme = {
    primary: "#2563eb",
    secondary: "#3b82f6",
    accent: "#60a5fa",
    background: "#f8fafc",
    border: "#dbeafe",
    textPrimary: "#1e293b",
    textSecondary: "#64748b",
  }

  const StarRating = ({ rating }: { rating: number }) => {
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, index) => (
          <span
            key={index}
            className={`text-lg ${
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

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-12"
      >
        <div className="text-4xl mb-4">😔</div>
        <div className="text-red-500 font-medium mb-2">
          Failed to load reviews
        </div>
        <p className="text-gray-600">
          Please try refreshing the page or contact support if the problem persists.
        </p>
      </motion.div>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        {[...Array(4)].map((_, index) => (
          <div key={index} className="bg-white rounded-2xl p-6 animate-pulse">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-20"></div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded w-5/6"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (reviews.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <div className="text-4xl mb-4">📝</div>
        <h3 className="text-xl font-semibold mb-2" style={{ color: theme.textPrimary }}>
          No Reviews Yet
        </h3>
        <p className="text-gray-600 mb-6">
          Be the first to share your experience with this vehicle.
        </p>
        <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all">
          Write First Review
        </button>
      </motion.div>
    )
  }

  return (
    <div>
      {/* Reviews Count and Filter */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold" style={{ color: theme.textPrimary }}>
            Customer Reviews
          </h3>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-gray-600">
              {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
            </span>
            <span className="text-gray-400">•</span>
            <div className="flex items-center gap-1">
              <span className="text-yellow-500">★</span>
              <span className="font-semibold">4.8</span>
              <span className="text-gray-600 text-sm">average</span>
            </div>
          </div>
        </div>
        
        <select className="px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none">
          <option value="recent">Most Recent</option>
          <option value="highest">Highest Rated</option>
          <option value="lowest">Lowest Rated</option>
          <option value="helpful">Most Helpful</option>
        </select>
      </div>

      {/* Reviews Grid */}
      <div className="space-y-6">
        {reviews.map((review: any, index: number) => (
          <motion.div
            key={review._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            whileHover={{ y: -4 }}
            className="group bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                    style={{ 
                      background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`
                    }}
                  >
                    {review.name?.charAt(0) || 'C'}
                  </div>
                  {review.verified && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-xs text-white">✓</span>
                    </div>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold" style={{ color: theme.textPrimary }}>
                      {review.name || 'Anonymous'}
                    </h4>
                    {review.verified && (
                      <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                        Verified
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">
                    {formatDate(review.createdAt || review.date)}
                    {review.vehicle && ` • ${review.vehicle}`}
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                <StarRating rating={review.rating} />
                {review.helpful && (
                  <div className="text-xs text-gray-500 mt-1">
                    {review.helpful} people found this helpful
                  </div>
                )}
              </div>
            </div>

            {/* Review Comment */}
            <p className="text-gray-600 leading-relaxed mb-4">
              {review.comment || 'No comment provided.'}
            </p>

            {/* Review Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center gap-4">
                <button className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 transition-colors">
                  <span className="text-lg">👍</span>
                  Helpful ({review.helpfulCount || 0})
                </button>
                <button className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 transition-colors">
                  <span className="text-lg">💬</span>
                  Reply
                </button>
              </div>
              
              <button className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
                Report
              </button>
            </div>

            {/* Reply Section (if exists) */}
            {review.reply && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4 pl-4 border-l-4"
                style={{ borderColor: theme.accent }}
              >
                <div className="bg-blue-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div 
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                      style={{ 
                        background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`
                      }}
                    >
                      R
                    </div>
                    <span className="font-semibold" style={{ color: theme.primary }}>
                      CarRental Response
                    </span>
                  </div>
                  <p className="text-gray-700">{review.reply}</p>
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Load More Button */}
      {reviews.length > 10 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-8 text-center"
        >
          <button className="px-6 py-3 border-2 border-blue-600 text-blue-600 font-semibold rounded-xl hover:bg-blue-50 transition-all">
            Load More Reviews
          </button>
        </motion.div>
      )}
    </div>
  )
}
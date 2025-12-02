import { Metadata } from 'next'
import ReviewsList from '../../components/ReviewsList'

export const metadata: Metadata = {
  title: 'Customer Reviews | CarRental',
  description: 'Read honest reviews from our customers about their car rental experiences.',
}

export default function ReviewsPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-blue-50 via-white to-white py-16 md:py-24">
        <div className="absolute inset-0 bg-white/50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-6">
              Customer Feedback
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              <span className="block" style={{ color: '#1e293b' }}>Customer</span>
              <span style={{ color: '#2563eb' }}>Reviews</span>
            </h1>
            
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Read honest reviews from real customers about their experiences with our car rental services.
              Your feedback helps us improve and assists others in making informed decisions.
            </p>
          </div>
        </div>
      </div>

      {/* Stats Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 mb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { value: '4.8', label: 'Average Rating', symbol: '⭐' },
            { value: '500+', label: 'Total Reviews', symbol: '📝' },
            { value: '98%', label: 'Satisfaction', symbol: '😊' },
            { value: '24/7', label: 'Verified Reviews', symbol: '✅' },
          ].map((stat, index) => (
            <div 
              key={stat.label}
              className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 text-center"
            >
              <div className="text-4xl mb-3">{stat.symbol}</div>
              <div className="text-3xl font-bold" style={{ color: '#2563eb' }}>
                {stat.value}
              </div>
              <div className="text-gray-600 mt-2">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Reviews Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column - Reviews List */}
          <div className="lg:w-2/3">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold" style={{ color: '#1e293b' }}>
                  All Reviews
                </h2>
                <p className="text-gray-600 mt-1">Sorted by: Most recent</p>
              </div>
              
              <div className="flex items-center gap-2">
                <button className="px-4 py-2 bg-blue-50 text-blue-600 font-medium rounded-lg hover:bg-blue-100 transition-colors">
                  🔥 Most Helpful
                </button>
                <button className="px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors">
                  ⭐ Highest Rated
                </button>
              </div>
            </div>

            {/* Reviews List Component */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <ReviewsList vehicleId={''} />
            </div>

            {/* Pagination */}
            <div className="mt-8 flex items-center justify-between">
              <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                ← Previous
              </button>
              <div className="flex items-center gap-2">
                {[1, 2, 3].map((page) => (
                  <button
                    key={page}
                    className={`w-10 h-10 rounded-lg transition-colors ${
                      page === 1 
                        ? 'bg-blue-600 text-white' 
                        : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <span className="text-gray-500">...</span>
              </div>
              <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                Next →
              </button>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:w-1/3">
            <div className="sticky top-8 space-y-6">
              {/* Rating Summary */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                <h3 className="text-lg font-semibold mb-4" style={{ color: '#1e293b' }}>
                  Rating Summary
                </h3>
                
                <div className="space-y-4">
                  {[
                    { stars: 5, percentage: 85, count: 425 },
                    { stars: 4, percentage: 12, count: 60 },
                    { stars: 3, percentage: 2, count: 10 },
                    { stars: 2, percentage: 1, count: 5 },
                    { stars: 1, percentage: 0, count: 0 },
                  ].map((item) => (
                    <div key={item.stars} className="flex items-center gap-3">
                      <div className="flex items-center w-20">
                        <span className="text-gray-600 w-6">{item.stars}</span>
                        <span className="text-yellow-500 ml-2">★</span>
                      </div>
                      <div className="flex-1">
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-yellow-500 to-orange-500"
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                      <div className="w-12 text-right text-sm text-gray-600">
                        {item.percentage}%
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-3xl font-bold" style={{ color: '#2563eb' }}>
                        4.8
                      </div>
                      <div className="flex mt-1">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className="text-yellow-500">★</span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-gray-600">Based on</div>
                      <div className="text-lg font-semibold">500+ reviews</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Review Guidelines */}
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <span className="text-xl">💡</span>
                  Review Guidelines
                </h3>
                <ul className="space-y-3 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    Share your honest experience
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    Be specific about vehicle condition
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    Mention service quality
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    Avoid personal information
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
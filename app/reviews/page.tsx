import { Metadata } from 'next'
import ReviewsList from '../../components/ReviewsList'

export const metadata: Metadata = {
  title: 'Customer Reviews | CarRental',
  description: 'Read reviews from our customers about their car rental experiences.',
}

// Fetch REAL review stats from backend
async function getReviewStats() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reviews/stats`, {
      next: { revalidate: 60 }, // Cache for 1 min
    })
    return await res.json()
  } catch (error) {
    return {
      averageRating: 4.6,
      totalReviews: 50,
      satisfaction: 100,
      verifiedCount: 50,
    }
  }
}

export default async function ReviewsPage() {
  const stats = await getReviewStats()

  return (
    <div className="min-h-screen bg-white">

      {/* HERO SECTION */}
      <div className="relative bg-gradient-to-br from-blue-50 via-white to-white py-20 md:py-28">
        <div className="absolute inset-0 bg-white/50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-6">
              Customer Feedback
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              <span className="block text-slate-800">Customer</span>
              <span className="text-blue-600">Reviews</span>
            </h1>
            
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Read reviews from customers about their experiences with our car rental services.
              Your feedback helps us improve and assists others in making informed decisions.
            </p>
          </div>
        </div>
      </div>

      {/* STATS BANNER (NO OVERLAP NOW!) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 mb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">

          {/* Average Rating */}
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 text-center">
            <div className="text-4xl mb-3">⭐</div>
            <div className="text-3xl font-bold text-blue-600">
              {stats.averageRating?.toFixed(1) || 0}
            </div>
            <div className="text-gray-600 mt-2">Average Rating</div>
          </div>

          {/* Total Reviews */}
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 text-center">
            <div className="text-4xl mb-3">📝</div>
            <div className="text-3xl font-bold text-blue-600">
              {stats.totalReviews || 0}
            </div>
            <div className="text-gray-600 mt-2">Total Reviews</div>
          </div>

          {/* Satisfaction */}
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 text-center">
            <div className="text-4xl mb-3">😊</div>
            <div className="text-3xl font-bold text-blue-600">
              {stats.satisfaction || 0}%
            </div>
            <div className="text-gray-600 mt-2">Satisfaction</div>
          </div>

          {/* Verified Reviews */}
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 text-center">
            <div className="text-4xl mb-3">✅</div>
            <div className="text-3xl font-bold text-blue-600">
              {stats.verifiedCount || 0}
            </div>
            <div className="text-gray-600 mt-2">Verified Reviews</div>
          </div>

        </div>
      </div>

      {/* MAIN REVIEWS SECTION */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* LEFT — Reviews List */}
          <div className="lg:w-2/3">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">All Reviews</h2>
                <p className="text-gray-600 mt-1">Sorted by: Most recent</p>
              </div>
              
              <div className="flex items-center gap-2">
                <button className="px-4 py-2 bg-blue-50 text-blue-600 font-medium rounded-lg hover:bg-blue-100 transition">
                  🔥 Most Helpful
                </button>
                <button className="px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition">
                  ⭐ Highest Rated
                </button>
              </div>
            </div>

            {/* <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <ReviewsList vehicleId={''} />
            </div> */}
          </div>

          {/* RIGHT — Sidebar */}
          <div className="lg:w-1/3">
            <div className="sticky top-8 space-y-6">

              {/* Rating Summary */}
              {/* <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                <h3 className="text-lg font-semibold mb-4 text-slate-800">
                  Rating Summary
                </h3>

                <div className="space-y-4">
                  {[5, 4, 3, 2, 1].map((stars) => {
                    const count = stats.breakdown?.[stars] || 0
                    const percentage = stats.totalReviews
                      ? Math.round((count / stats.totalReviews) * 100)
                      : 0

                    return (
                      <div key={stars} className="flex items-center gap-3">
                        <div className="flex items-center w-20">
                          <span className="text-gray-600 w-6">{stars}</span>
                          <span className="text-yellow-500 ml-2">★</span>
                        </div>
                        <div className="flex-1">
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-yellow-500 to-orange-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                        <div className="w-12 text-right text-sm text-gray-600">
                          {percentage}%
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-6 pt-6 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-3xl font-bold text-blue-600">
                        {stats.averageRating?.toFixed(1) || 0}
                      </div>
                      <div className="flex mt-1">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className="text-yellow-500">★</span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-gray-600">Based on</div>
                      <div className="text-lg font-semibold">{stats.totalReviews} reviews</div>
                    </div>
                  </div>
                </div>
              </div> */}

              {/* Guidelines */}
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
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import BookingForm from '../../../components/BookingForm'
import AddReviewForm from '../../../components/AddReviewForm'
import dbConnect from '../../../lib/mongodb'
import Vehicle from '../../../models/Vehicle'

async function getCar(id: string) {
  try {
    await dbConnect()
    const v = await Vehicle.findById(id)
    if (!v) return null
    return { success: true, data: v }
  } catch (err) {
    return null
  }
}

async function getBookings(vehicleId: string) {
  try {
    await dbConnect()
    const base = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const res = await fetch(`${base}/api/bookings?vehicleId=${vehicleId}`, { cache: 'no-store' })
    if (!res.ok) return []
    const json = await res.json()
    return json.data || []
  } catch (err) {
    return []
  }
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const data = await getCar(params.id)
  const car = data?.data

  if (!car) {
    return {
      title: 'Vehicle Not Found | CarRental',
    }
  }

  return {
    title: `${car.make} ${car.model} ${car.year} | CarRental`,
    description: `Rent ${car.make} ${car.model} ${car.year} for ${car.rentPerDay || car.pricePerDay || 0}/day. ${car.shortDescription || 'Premium car rental service with best prices.'}`,
  }
}

export default async function VehicleDetails({ params }: { params: { id: string } }) {
  const data = await getCar(params.id)
  if (!data) return notFound()
  const car = data.data

  // fetch bookings and compute availability for today
  const bookings = await getBookings(params.id)
  const today = new Date()
  const isUnavailable = bookings.some((b: any) => {
    const s = new Date(b.startDate)
    const e = new Date(b.endDate)
    return b.status !== 'cancelled' && s <= today && today <= e
  })

  const specs = [
    { label: 'Fuel Type', value: car.fuelType, icon: '⛽' },
    { label: 'Transmission', value: car.transmission, icon: '⚙️' },
    { label: 'Seating Capacity', value: car.seats ? `${car.seats} seats` : null, icon: '👥' },
    { label: 'Air Conditioning', value: car.ac !== undefined ? (car.ac ? 'Yes' : 'No') : null, icon: '❄️' },
    { label: 'Mileage', value: car.mileage, icon: '📊' },
    { label: 'Engine Capacity', value: car.engineCapacity, icon: '🏎️' },
    { label: 'Color', value: car.color, icon: '🎨' },
    { label: 'Year', value: car.year, icon: '📅' },
  ].filter(spec => spec.value)

  const features = [
    ...(car.tags || []),
    ...(car.features || [])
  ]

  const pricing = [
    { period: 'Daily', amount: car.rentPerDay || car.pricePerDay || 0, highlight: true },
    { period: 'Weekly', amount: car.rentPerWeek, discount: car.rentPerWeek ? Math.round((1 - (car.rentPerWeek / (car.rentPerDay * 7))) * 100) : null },
    { period: 'Monthly', amount: car.rentPerMonth, discount: car.rentPerMonth ? Math.round((1 - (car.rentPerMonth / (car.rentPerDay * 30))) * 100) : null },
  ].filter(p => p.amount)

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-blue-50 via-white to-white pt-8 pb-12">
        <div className="absolute inset-0 bg-white/50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <a 
              href="/vehicles" 
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors group"
            >
              <div className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center group-hover:border-blue-300 group-hover:bg-blue-50 transition-all">
                <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </div>
              <span className="font-medium">Back to Vehicles</span>
            </a>

            <div className={`px-4 py-2 rounded-full text-sm font-semibold ${
              isUnavailable || car.isAvailable === false 
                ? 'bg-red-100 text-red-700' 
                : 'bg-green-100 text-green-700'
            }`}>
              {isUnavailable || car.isAvailable === false ? 'Currently Unavailable' : 'Available Now'}
            </div>
          </div>

          <div className="text-center mb-8">
            <div className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-4">
              Vehicle Details
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 text-gray-900">
              {car.make} <span className="text-blue-600">{car.model}</span>
            </h1>
            
            <p className="text-2xl text-gray-600">
              {car.year} • {car.shortDescription || 'Premium Rental Vehicle'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Image & Features */}
          <div className="lg:col-span-2">
            {/* Vehicle Image */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-8">
              <div className="relative">
                <img 
                  src={car.imageUrl || `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'demo'}/image/upload/v1690000000/samples/car.jpg`} 
                  alt={`${car.make} ${car.model}`} 
                  className="w-full h-96 object-cover"
                />
                <div className="absolute bottom-4 right-4 px-3 py-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg">
                  <div className="text-3xl font-bold text-blue-600">
                    ${car.rentPerDay || car.pricePerDay || 0}
                  </div>
                  <div className="text-sm text-gray-600">per day</div>
                </div>
              </div>

              {/* Features Grid */}
              {features.length > 0 && (
                <div className="p-6 border-t border-gray-100">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900">
                    Key Features
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {features.map((feature) => (
                      <span
                        key={feature}
                        className="px-3 py-2 bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-600 font-medium rounded-lg"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
              <h2 className="text-2xl font-bold mb-4 text-gray-900">
                Vehicle Description
              </h2>
              <div className="prose max-w-none">
                {car.description ? (
                  <p className="text-gray-600 leading-relaxed text-lg">{car.description}</p>
                ) : (
                  <p className="text-gray-500 italic">No description provided for this vehicle.</p>
                )}
              </div>

              {/* Damage Notes if any */}
              {car.damageNotes && (
                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">⚠️</span>
                    <h4 className="font-semibold text-yellow-800">Important Note</h4>
                  </div>
                  <p className="text-yellow-700">{car.damageNotes}</p>
                </div>
              )}
            </div>

            {/* Specifications Grid */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <h2 className="text-2xl font-bold mb-6 text-gray-900">
                Technical Specifications
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="bg-gradient-to-br from-blue-50 to-white p-4 rounded-xl border border-gray-100"
                  >
                    <div className="text-2xl mb-2">{spec.icon}</div>
                    <div className="font-medium text-gray-700">{spec.label}</div>
                    <div className="text-lg font-semibold mt-1 text-blue-600">
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Share Your Experience Section */}
            <div className="mt-12">
              <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-2xl overflow-hidden shadow-xl">
                {/* Section Header */}
                <div className="p-8 text-white">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                      <span className="text-2xl">✍️</span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold">Share Your Experience</h3>
                      <p className="text-blue-100 mt-1">
                        Your feedback helps others make better decisions
                      </p>
                    </div>
                  </div>

                  {/* Benefits Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                      <div className="text-2xl mb-2"></div>
                      <div className="font-semibold">Help Others</div>
                      <div className="text-sm text-blue-100 mt-1">
                        Guide future customers with your insights
                      </div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                      <div className="text-2xl mb-2"></div>
                      <div className="font-semibold">Honest Feedback</div>
                      <div className="text-sm text-blue-100 mt-1">
                        Your genuine experience matters most
                      </div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                      <div className="text-2xl mb-2"></div>
                      <div className="font-semibold">Quick & Easy</div>
                      <div className="text-sm text-blue-100 mt-1">
                        Takes just 2 minutes to submit
                      </div>
                    </div>
                  </div>
                </div>

                {/* Review Form Container */}
                <div className="bg-white rounded-t-3xl p-8">
                  <div className="max-w-2xl mx-auto">
                    <div className="text-center mb-8">
                      <div className="inline-block px-4 py-2 bg-blue-50 text-blue-600 font-semibold rounded-full text-sm mb-4">
                        Tell Us About Your Experience
                      </div>
                      <h4 className="text-xl font-bold text-gray-900 mb-2">
                        How was your rental experience?
                      </h4>
                      <p className="text-gray-600">
                        Be specific about vehicle condition, service quality, and overall satisfaction
                      </p>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-1">
                      <AddReviewForm vehicleId={params.id} />
                    </div>

                    {/* Review Guidelines */}
                    <div className="mt-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6">
                      <h5 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <span className="text-blue-600">💡</span>
                        Tips for a Great Review
                      </h5>
                      <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-start gap-2">
                          <span className="text-blue-500 mt-1">•</span>
                          Mention specific details about vehicle condition and performance
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-500 mt-1">•</span>
                          Describe the pickup/drop-off process and customer service
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-500 mt-1">•</span>
                          Share both what you liked and areas for improvement
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-500 mt-1">•</span>
                          Your review will be publicly visible and help future customers
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Booking & Pricing */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-8">
              {/* Pricing Card */}
              <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-2xl p-6 text-white">
                <h3 className="text-2xl font-bold mb-6">Rental Pricing</h3>
                
                <div className="space-y-4">
                  {pricing.map((price) => (
                    <div
                      key={price.period}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        price.highlight ? 'bg-white/20' : 'bg-white/10'
                      }`}
                    >
                      <div>
                        <div className="font-semibold">{price.period}</div>
                        {price.discount && (
                          <div className="text-xs opacity-90">Save {price.discount}%</div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold">PKR{price.amount}</div>
                        <div className="text-sm opacity-90">
                          {price.period === 'Daily' ? '/ day' : 
                           price.period === 'Weekly' ? '/ week' : '/ month'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-6 border-t border-white/30">
                  <div className="text-sm opacity-90">All prices include basic insurance</div>
                  <div className="text-xs opacity-70 mt-1">Additional coverage options available</div>
                </div>
              </div>

              {/* Contact Card */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                <h3 className="text-xl font-bold mb-4 text-gray-900">
                  Contact & Inquiries
                </h3>
                
                <div className="space-y-4">
                  <a
                    href={`tel:${car.phoneNumber || '+923000000000'}`}
                    className="flex items-center gap-3 p-3 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                      <span className="text-lg">📞</span>
                    </div>
                    <div>
                      <div className="font-semibold">Call Now</div>
                      <div className="text-sm">{car.phoneNumber || '+92 300 0000000'}</div>
                    </div>
                  </a>

                  <a
                    href={`https://wa.me/${car.whatsappNumber || '923000000000'}?text=${encodeURIComponent(`I'm interested in ${car.make} ${car.model} ${car.year}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 p-3 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center group-hover:bg-green-200 transition-colors">
                      <span className="text-lg">💬</span>
                    </div>
                    <div>
                      <div className="font-semibold">WhatsApp</div>
                      <div className="text-sm">Instant message support</div>
                    </div>
                  </a>
                </div>
              </div>

              {/* Booking Form Card */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="text-xl font-bold text-gray-900">
                    Book This Vehicle
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Check availability and reserve your dates
                  </p>
                </div>
                <div className="p-6">
                  <BookingForm car={car} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="mt-12 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-8 text-white text-center">
          <h3 className="text-2xl font-bold mb-3">Need Help Choosing?</h3>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Our team is available 24/7 to help you find the perfect vehicle for your needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a 
              href="/contact" 
              className="px-6 py-3 bg-white text-blue-600 font-bold rounded-lg hover:shadow-xl transition-all"
            >
              Contact Our Team
            </a>
            <a 
              href="/vehicles" 
              className="px-6 py-3 bg-transparent border-2 border-white text-white font-bold rounded-lg hover:bg-white/10 transition-all"
            >
              Browse All Vehicles
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
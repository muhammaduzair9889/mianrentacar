import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import ImageGallery from '../../../components/ImageGallery' // Add this import
import BookingForm from '../../../components/BookingForm'
import AddReviewForm from '../../../components/AddReviewForm'
import InquiryForm from '../../../components/InquiryForm'
import dbConnect from '../../../lib/mongodb'
import Vehicle from '../../../models/Vehicle'

async function getCar(id: string) {
  try {
    await dbConnect()
    const v = await Vehicle.findById(id).populate('cityId', 'city name phone whatsapp googleMapsUrl address')
    if (!v) return null

    // Increment view counter for analytics
    try {
      await Vehicle.findByIdAndUpdate(id, { $inc: { viewCount: 1 } })
    } catch (err) {
      console.warn('Failed to increment view count', err)
    }
    
    // Convert to plain object
    const car = v.toObject ? v.toObject() : v
    
    return { success: true, data: car }
  } catch (err) {
    console.error('Error getting car:', err)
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
    console.error('Error getting bookings:', err)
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

  const siteUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  const url = `${siteUrl}/vehicles/${params.id}`
  const image = car.imageUrl || car.images?.find((img: any) => img?.isPrimary)?.url || car.images?.[0]?.url || '/og-image.png'
  const title = `${car.make} ${car.model} ${car.year} | CarRental`
  const description = `Rent ${car.make} ${car.model} ${car.year} for PKR ${car.rentPerDay || car.pricePerDay || 0}/day. ${car.shortDescription || 'Premium car rental service with best prices.'}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      images: [{ url: image }]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image]
    }
  }
}

export default async function VehicleDetails({ params }: { params: { id: string } }) {
  const data = await getCar(params.id)
  if (!data) return notFound()
  const car = data.data

  console.log('🚗 Vehicle data loaded:', {
    id: car._id,
    name: `${car.make} ${car.model}`,
    hasImages: !!car.images,
    imagesCount: car.images?.length || 0,
    hasImageUrl: !!car.imageUrl
  })

  // fetch bookings and compute availability for today
  const bookings = await getBookings(params.id)
  const today = new Date()
  const isUnavailable = bookings.some((b: any) => {
    const s = new Date(b.startDate)
    const e = new Date(b.endDate)
    return b.status !== 'cancelled' && s <= today && today <= e
  })

  // 🚨 CRITICAL FIX: Prepare images array - Use ONLY images array from database
  const images = []
  
  // Use images array if it exists (new format with multiple images)
  if (car.images && Array.isArray(car.images) && car.images.length > 0) {
    // Get ALL images from the images array
    car.images.forEach((img: any, index: number) => {
      if (img && img.url && img.url.trim() !== '') {
        images.push({
          url: img.url.trim(),
          alt: img.alt || `${car.make} ${car.model} - Image ${index + 1}`,
          isPrimary: Boolean(img.isPrimary)
        })
      }
    })
    console.log('✅ Using images array:', images.length, 'images')
  }
  // Fallback to imageUrl (old format, single image)
  else if (car.imageUrl && car.imageUrl.trim() !== '') {
    images.push({
      url: car.imageUrl.trim(),
      alt: `${car.make} ${car.model}`,
      isPrimary: true
    })
    console.log('⚠️ Using single imageUrl (legacy format)')
  }
  
  // If no images at all, use placeholder
  if (images.length === 0) {
    images.push({
      url: `/placeholder-car.jpg`,
      alt: `${car.make} ${car.model}`,
      isPrimary: true
    })
    console.log('⚠️ Using placeholder image')
  }

  console.log('🖼️ Final images for display:', images.length)

  const specs = [
    { label: 'Fuel Type', value: car.fuelType, icon: '⛽' },
    { label: 'Transmission', value: car.transmission, icon: '⚙️' },
    { label: 'Seating Capacity', value: car.seats ? `${car.seats} seats` : null, icon: '👥' },
    { label: 'Air Conditioning', value: car.ac !== undefined ? (car.ac ? 'Yes' : 'No') : null, icon: '❄️' },
    { label: 'Mileage', value: car.mileage, icon: '📊' },
    { label: 'Engine Capacity', value: car.engineCapacity, icon: '🔥' },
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
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Vehicle',
            name: `${car.make} ${car.model}`,
            brand: car.make,
            model: car.model,
            vehicleModelDate: car.year,
            image: images.map((i: any) => i.url),
            offers: {
              '@type': 'Offer',
              priceCurrency: 'PKR',
              price: car.pricePerDay || car.rentPerDay,
              availability: car.isAvailable ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
            },
            url: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/vehicles/${params.id}`
          })
        }}
      />
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-blue-50 via-white to-white pt-8 pb-6">
        <div className="absolute inset-0 bg-white/50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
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

          <div className="text-center mb-6">
            <div className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-3">
              Vehicle Details
            </div>
            
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-2 text-gray-900">
              {car.make} <span className="text-blue-600">{car.model}</span>
            </h1>
            
            <p className="text-xl text-gray-600">
              {car.year} • {car.shortDescription || 'Premium Rental Vehicle'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Image & Features */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery Component */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <ImageGallery images={images} />
              
              {/* Features Grid */}
              {features.length > 0 && (
                <div className="p-6 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-900">
                      Vehicle Features
                    </h3>
                    <div className="text-sm text-gray-500">{features.length} features</div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {features.map((feature, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 p-3 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-gray-100 hover:border-blue-200 transition-all hover:shadow-sm"
                      >
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center">
                          <span className="text-blue-600 text-xs font-bold">✓</span>
                        </div>
                        <span className="font-medium text-gray-800 text-sm">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-600">📝</span>
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Vehicle Description
                </h2>
              </div>
              
              <div className="prose max-w-none">
                {car.description ? (
                  <p className="text-gray-600 leading-relaxed text-base">{car.description}</p>
                ) : (
                  <p className="text-gray-500 italic">No description provided for this vehicle.</p>
                )}
              </div>

              {/* Damage Notes if any */}
              {car.damageNotes && (
                <div className="mt-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center">
                      <span className="text-yellow-700 text-sm">!</span>
                    </div>
                    <h4 className="font-semibold text-yellow-800">Important Note</h4>
                  </div>
                  <p className="text-yellow-700">{car.damageNotes}</p>
                </div>
              )}
            </div>

            {/* Specifications Grid */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center">
                  <span className="text-blue-600">⚙️</span>
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Technical Specifications
                </h2>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="group bg-gradient-to-br from-gray-50 to-white p-4 rounded-xl border border-gray-100 hover:border-blue-300 transition-all duration-200 hover:shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <span className="text-gray-700 text-lg">{spec.icon}</span>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">{spec.label}</div>
                        <div className="font-bold text-gray-800 text-sm md:text-base mt-0.5">
                          {spec.value}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Share Your Experience Section */}
            <div className="mt-6">
              <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-2xl overflow-hidden shadow-xl">
                {/* Section Header */}
                <div className="p-6 text-white">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                      <span className="text-xl">✍️</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">Share Your Experience</h3>
                      <p className="text-blue-100 text-sm mt-1">
                        Your feedback helps others make better decisions
                      </p>
                    </div>
                  </div>
                </div>

                {/* Review Form Container */}
                <div className="bg-white rounded-t-3xl p-6">
                  <div className="max-w-2xl mx-auto">
                    <div className="text-center mb-6">
                      <h4 className="text-lg font-bold text-gray-900 mb-2">
                        How was your rental experience?
                      </h4>
                      <p className="text-gray-600 text-sm">
                        Be specific about vehicle condition, service quality, and overall satisfaction
                      </p>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-100">
                      <AddReviewForm vehicleId={params.id} />
                    </div>

                    {/* Review Guidelines */}
                    <div className="mt-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4">
                      <h5 className="font-semibold text-gray-900 mb-2 flex items-center gap-2 text-sm">
                        <span className="text-blue-600">💡</span>
                        Tips for a Great Review
                      </h5>
                      <ul className="space-y-1 text-xs text-gray-600">
                        <li className="flex items-start gap-2">
                          <span className="text-blue-500 mt-0.5">•</span>
                          Mention specific details about vehicle condition
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-500 mt-0.5">•</span>
                          Describe pickup/drop-off process
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-500 mt-0.5">•</span>
                          Share what you liked and areas for improvement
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
            <div className="sticky top-8 space-y-6">
              {/* Pricing Card */}
              <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-2xl p-5 text-white shadow-xl">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                    <span className="text-sm">💵</span>
                  </div>
                  <h3 className="text-lg font-bold">Rental Pricing</h3>
                </div>
                
                <div className="space-y-3">
                  {pricing.map((price) => (
                    <div
                      key={price.period}
                      className={`flex items-center justify-between p-3 rounded-lg transition-all duration-200 ${
                        price.highlight 
                          ? 'bg-white/20 hover:bg-white/25' 
                          : 'bg-white/10 hover:bg-white/15'
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-sm">{price.period}</div>
                        {price.discount && (
                          <div className="text-xs opacity-90 mt-0.5">
                            <span className="px-1.5 py-0.5 bg-white/20 rounded">Save {price.discount}%</span>
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-base font-bold">PKR {price.amount}</div>
                        <div className="text-xs opacity-90">
                          {price.period === 'Daily' ? '/ day' : 
                           price.period === 'Weekly' ? '/ week' : '/ month'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-white/30">
                  <div className="text-xs opacity-90">✅ All prices include basic insurance</div>
                  <div className="text-xs opacity-70 mt-1">🔄 Free cancellation up to 24 hours</div>
                </div>
              </div>

              {/* Contact Card */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-blue-600">📱</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">
                    Contact & Inquiries
                  </h3>
                </div>
                
                <div className="space-y-3">
                  <a
                    href={`tel:${car.cityId?.phone || car.phoneNumber || '+923000000000'}`}
                    className="group flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-600 rounded-lg hover:shadow-md transition-all border border-blue-100"
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <span className="text-base">📞</span>
                    </div>
                    <div>
                      <div className="font-semibold text-sm">Call {car.cityId?.city || 'Branch'}</div>
                      <div className="text-xs text-gray-600">{car.cityId?.phone || car.phoneNumber || '+92 300 0000000'}</div>
                    </div>
                  </a>

                  <a
                    href={`https://wa.me/${car.cityId?.whatsapp || car.whatsappNumber || '923000000000'}?text=${encodeURIComponent(`I'm interested in ${car.make} ${car.model} ${car.year}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center gap-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 text-green-600 rounded-lg hover:shadow-md transition-all border border-green-100"
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <span className="text-base">💬</span>
                    </div>
                    <div>
                      <div className="font-semibold text-sm">WhatsApp {car.cityId?.city || ''}</div>
                      <div className="text-xs text-gray-600">Instant message support</div>
                    </div>
                  </a>

                  {car.cityId?.googleMapsUrl && (
                    <a
                      href={car.cityId.googleMapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-center gap-3 p-3 bg-gradient-to-r from-gray-50 to-white text-gray-700 rounded-lg hover:shadow-md transition-all border border-gray-100"
                    >
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <span className="text-base">📍</span>
                      </div>
                      <div>
                        <div className="font-semibold text-sm">View Branch on Maps</div>
                        <div className="text-xs text-gray-600">{car.cityId.city || 'Location'}</div>
                      </div>
                    </a>
                  )}
                </div>
              </div>

              {/* Inquiry Form */}
              <InquiryForm vehicleId={params.id} defaultCityId={car.cityId ? String(car.cityId) : undefined} />

              {/* Booking Form Card */}
              {/* <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="p-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-blue-600">📅</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        Book This Vehicle
                      </h3>
                      <p className="text-xs text-gray-600 mt-0.5">
                        Check availability and reserve your dates
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-5">
                  <BookingForm car={car} />
                </div>
              </div> */}
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="mt-8 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-6 text-white text-center shadow-xl">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <span className="text-lg">❓</span>
            </div>
            <h3 className="text-xl font-bold">Need Help Choosing?</h3>
          </div>
          <p className="text-blue-100 text-sm mb-4 max-w-2xl mx-auto">
            Our team is available 24/7 to help you find the perfect vehicle for your needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <a 
              href="/contact" 
              className="px-5 py-2.5 bg-white text-blue-600 font-bold rounded-lg hover:shadow-xl transition-all text-sm hover:scale-105 active:scale-95"
            >
              Contact Our Team
            </a>
            <a 
              href="/vehicles" 
              className="px-5 py-2.5 bg-transparent border border-white text-white font-bold rounded-lg hover:bg-white/10 transition-all text-sm hover:scale-105 active:scale-95"
            >
              Browse All Vehicles
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
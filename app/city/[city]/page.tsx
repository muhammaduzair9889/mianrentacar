import { Metadata } from 'next'
import dbConnect from '../../../lib/mongodb'
import Location from '../../../models/Location'
import Vehicle from '../../../models/Vehicle'
import CarCard from '../../../components/CarCard'

async function getCityData(city: string) {
  await dbConnect()
  const loc = await Location.findOne({ city: new RegExp(`^${city}$`, 'i') }).lean()
  if (!loc) return { location: null, vehicles: [] }
  const locObj = loc as any
  const vehicles = await Vehicle.find({ cityId: locObj._id }).limit(30).lean()
  return { location: locObj, vehicles }
}

export async function generateMetadata({ params }: { params: { city: string } }): Promise<Metadata> {
  const { city } = params
  await dbConnect()
  const loc = await Location.findOne({ city: new RegExp(`^${city}$`, 'i') }).lean()
  const locObj = loc as any
  if (!locObj) return { title: `${city} Car Rentals | MIAN Rent & Tours` }
  const title = `${locObj.city} Car Rentals | MIAN Rent & Tours`
  const description = `Book reliable car rentals in ${locObj.city}. Call ${locObj.phone || locObj.whatsapp || 'our team'} for instant bookings and branch support.`
  const url = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://example.com'}/city/${encodeURIComponent(locObj.city)}`
  const images = ['/og-image.png']
  return {
    title,
    description,
    openGraph: { title, description, url, type: 'website', images },
    twitter: { card: 'summary_large_image', title, description, images }
  }
}

export default async function CityPage({ params }: { params: { city: string } }) {
  const { city } = params
  const { location, vehicles } = await getCityData(city)

  if (!location) {
    return <div className="max-w-5xl mx-auto px-4 py-10"><h1 className="text-2xl font-bold">City not found</h1></div>
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: `MIAN Rent & Tours - ${location.city}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: location.city,
      addressCountry: location.country || 'Pakistan',
      streetAddress: location.address || ''
    },
    telephone: location.phone || location.whatsapp,
    url: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/city/${encodeURIComponent(location.city)}`
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-2xl border">
        <h1 className="text-3xl font-bold text-gray-900">Car Rentals in {location.city}</h1>
        <p className="text-gray-600 mt-2">Contact our {location.name || location.city} branch for bookings and support.</p>
        <div className="flex flex-wrap gap-3 mt-3 text-sm text-gray-700">
          {location.phone && <span className="px-3 py-1 rounded-lg bg-white border">📞 {location.phone}</span>}
          {location.whatsapp && <a className="px-3 py-1 rounded-lg bg-green-50 border text-green-700" href={`https://wa.me/${location.whatsapp}`}>💬 WhatsApp</a>}
          {location.googleMapsUrl && <a className="px-3 py-1 rounded-lg bg-white border text-blue-600" href={location.googleMapsUrl} target="_blank" rel="noreferrer">📍 View on Maps</a>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {vehicles.map((car: any) => (
          <CarCard
            key={car._id}
            id={car._id}
            title={`${car.make} ${car.model}`}
            price={car.pricePerDay}
            image={car.imageUrl || '/placeholder-car.jpg'}
            shortDescription={car.shortDescription}
            tags={car.tags}
            year={car.year}
            mileage={car.mileage}
            fuelType={car.fuelType}
            transmission={car.transmission}
            seats={car.seats}
          />
        ))}
        {vehicles.length === 0 && <div className="text-gray-600">No vehicles listed for this city yet.</div>}
      </div>
    </div>
  )
}

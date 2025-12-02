import { notFound } from 'next/navigation'
import BookingForm from '../../../components/BookingForm'
import ReviewsList from '../../../components/ReviewsList'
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

  const whatsappLink = `https://wa.me/923000000000?text=${encodeURIComponent(`I'm interested in ${car.make} ${car.model}`)}`

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <a href="/vehicles" className="text-slate-600 hover:text-slate-900">← Back to Vehicles</a>
        <h1 className="text-2xl font-semibold">{car.make} {car.model} — Details</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-6 items-start">
        <div className="md:col-span-1">
          <img src={car.imageUrl || `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'demo'}/image/upload/v1690000000/samples/car.jpg`} alt={`${car.make} ${car.model}`} className="w-full h-72 object-cover rounded-lg shadow" />
          <div className="mt-4 flex flex-wrap gap-2">
            {car.tags?.map((t: string) => <span key={t} className="text-xs px-2 py-1 bg-slate-100 rounded">{t}</span>)}
            {car.features?.map((f: string) => <span key={`f-${f}`} className="text-xs px-2 py-1 bg-emerald-100 text-emerald-800 rounded">{f}</span>)}
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold">{car.make} {car.model} <span className="text-lg font-medium text-slate-500">({car.year})</span></h2>
              <div className="mt-2 text-lg font-semibold text-slate-700">${car.rentPerDay || car.pricePerDay || 0} <span className="text-sm font-normal">/ day</span></div>
            </div>
            <div>
              <span className={`px-3 py-1 rounded text-sm ${isUnavailable ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {isUnavailable ? 'Currently Unavailable' : 'Available'}
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-slate-700">
            {car.ac !== undefined && <div><strong>AC:</strong> {car.ac ? 'Yes' : 'No'}</div>}
            {car.seats !== undefined && <div><strong>Seats:</strong> {car.seats}</div>}
            {car.mileage && <div><strong>Mileage:</strong> {car.mileage}</div>}
            {car.transmission && <div><strong>Transmission:</strong> {car.transmission}</div>}
            {car.fuelType && <div><strong>Fuel:</strong> {car.fuelType}</div>}
            {car.engineCapacity && <div><strong>Engine:</strong> {car.engineCapacity}</div>}
            {car.color && <div><strong>Color:</strong> {car.color}</div>}
            <div><strong>Availability:</strong> {car.isAvailable === false || car.availability === false || isUnavailable ? 'No' : 'Yes'}</div>
          </div>

          <div className="mt-6 prose text-slate-700">
            {car.description ? <p>{car.description}</p> : <p>No description provided.</p>}
          </div>

          {car.damageNotes && (
            <div className="mt-4 p-3 border rounded bg-yellow-50">
              <strong>Damage Notes:</strong>
              <p className="text-sm mt-1">{car.damageNotes}</p>
            </div>
          )}

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            {car.phoneNumber ? (
              <a href={`tel:${car.phoneNumber}`} className="inline-block px-4 py-3 bg-blue-600 text-white rounded shadow">Call: {car.phoneNumber}</a>
            ) : (
              <a href={`tel:+9230000000`} className="inline-block px-4 py-3 bg-blue-600 text-white rounded shadow">Call</a>
            )}
            {car.whatsappNumber ? (
              <a href={`https://wa.me/${car.whatsappNumber}?text=${encodeURIComponent(`I'm interested in ${car.make} ${car.model}`)}`} target="_blank" rel="noreferrer" className="inline-block px-4 py-3 bg-green-500 text-white rounded shadow">WhatsApp</a>
            ) : (
              <a href={whatsappLink} target="_blank" rel="noreferrer" className="inline-block px-4 py-3 bg-green-500 text-white rounded shadow">WhatsApp</a>
            )}
            <div className="ml-auto text-sm text-slate-600">Daily: <strong>${car.rentPerDay || car.pricePerDay || 0}</strong>{car.rentPerWeek ? <span className="ml-3">Weekly: <strong>${car.rentPerWeek}</strong></span> : null}{car.rentPerMonth ? <span className="ml-3">Monthly: <strong>${car.rentPerMonth}</strong></span> : null}</div>
          </div>

          <div className="mt-6">
            <BookingForm car={car} />
          </div>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-xl font-semibold">Customer Reviews</h2>
        <ReviewsList vehicleId={params.id} />
        <AddReviewForm vehicleId={params.id} />
      </div>
    </div>
  )
}
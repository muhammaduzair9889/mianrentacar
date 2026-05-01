import { NextResponse } from 'next/server'
import dbConnect from '../../../lib/mongodb'
import Booking from '../../../models/Booking'
import Vehicle from '../../../models/Vehicle'
import Location from '../../../models/Location'
import mongoose from 'mongoose'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const vehicleId = url.searchParams.get('vehicleId')
  const status = url.searchParams.get('status')
  await dbConnect()
  const filter: any = {}
  if (vehicleId && mongoose.Types.ObjectId.isValid(vehicleId)) filter.vehicleId = vehicleId
  if (status && status !== 'all') filter.status = status
  const q = Booking.find(filter).sort({ createdAt: -1 })
  const bookings = await q.exec()
  return NextResponse.json({ success: true, data: bookings })
}

export async function POST(req: Request) {
  const body = await req.json()
  const { 
    vehicleId, 
    customerName, 
    customerEmail, 
    customerPhone, 
    pickupDate, 
    dropoffDate,
    numberOfDays,
    bookingType,
    additionalServices,
    totalPrice,
    notes
  } = body || {}

  // Support both old (name, email, phone, startDate, endDate) and new formats
  const name = customerName || body.name
  const email = customerEmail || body.email
  const phone = customerPhone || body.phone
  const startDate = pickupDate || body.startDate
  const endDate = dropoffDate || body.endDate

  if (!vehicleId || !name || !email || !phone || !startDate || !endDate) {
    return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 })
  }

  await dbConnect()

  if (!mongoose.Types.ObjectId.isValid(vehicleId)) {
    return NextResponse.json({ success: false, message: 'Invalid vehicle id' }, { status: 400 })
  }

  // Fetch vehicle to compute price
  const vehicle = await Vehicle.findById(vehicleId)
  if (!vehicle) {
    return NextResponse.json({ success: false, message: 'Vehicle not found' }, { status: 404 })
  }

  const start = new Date(startDate)
  const end = new Date(endDate)
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
    return NextResponse.json({ success: false, message: 'Invalid dates' }, { status: 400 })
  }

  // Compute total price
  let computedPrice = totalPrice || 0
  if (!computedPrice) {
    const { durationAmount, durationUnit, profit } = body || {}
    if (durationAmount && durationUnit) {
      if (durationUnit === 'hours') {
        const hourly = (vehicle.pricePerDay || 0) / 24
        computedPrice = Math.round(hourly * Number(durationAmount))
      } else if (durationUnit === 'weeks') {
        computedPrice = (vehicle.pricePerDay || 0) * Number(durationAmount) * 7
      } else {
        computedPrice = (vehicle.pricePerDay || 0) * Number(durationAmount)
      }
    } else {
      const msPerDay = 1000 * 60 * 60 * 24
      const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / msPerDay))
      computedPrice = (vehicle.pricePerDay || 0) * days
    }
  }

  // Apply advance booking discount (7+ days)
  if (bookingType === 'advance' && numberOfDays >= 7) {
    computedPrice = Math.round(computedPrice * 0.9) // 10% discount
  }

  // resolve city
  let cityName = ''
  if (vehicle.cityId) {
    const loc = await Location.findById(vehicle.cityId).select('city name')
    cityName = loc?.city || loc?.name || ''
  }

  const bookingData: any = {
    vehicleId,
    cityId: vehicle.cityId,
    cityName,
    customerName: name,
    customerEmail: email,
    customerPhone: phone,
    pickupDate: start,
    dropoffDate: end,
    numberOfDays: numberOfDays || 1,
    bookingType: bookingType || 'quick',
    totalPrice: computedPrice,
    additionalServices: additionalServices || [],
    notes: notes || '',
    status: 'pending'
  }

  const booking = await Booking.create(bookingData)

  return NextResponse.json({ success: true, data: booking })
}
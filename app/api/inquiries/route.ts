import { NextResponse } from 'next/server'
import dbConnect from '../../../lib/mongodb'
import Inquiry from '../../../models/Inquiry'
import Location from '../../../models/Location'
import Vehicle from '../../../models/Vehicle'
import mongoose from 'mongoose'

export async function POST(req: Request) {
  const body = await req.json()
  const { name, phone, email, cityId, cityName, vehicleId, pickupDate, message } = body || {}

  if (!name || !phone) {
    return NextResponse.json({ success: false, message: 'Name and phone are required' }, { status: 400 })
  }

  await dbConnect()

  let resolvedCityName = cityName || ''
  if (cityId && mongoose.Types.ObjectId.isValid(cityId)) {
    const loc = await Location.findById(cityId)
    if (loc) resolvedCityName = loc.city || loc.name || resolvedCityName
  }

  // Validate vehicle id for analytics + linking
  let validVehicleId: any
  if (vehicleId && mongoose.Types.ObjectId.isValid(vehicleId)) {
    const vehicle = await Vehicle.findById(vehicleId).select('_id')
    if (vehicle) validVehicleId = vehicle._id
  }

  const inquiry = await Inquiry.create({
    name,
    phone,
    email: email || '',
    cityId: cityId && mongoose.Types.ObjectId.isValid(cityId) ? cityId : undefined,
    cityName: resolvedCityName,
    vehicleId: validVehicleId,
    pickupDate: pickupDate ? new Date(pickupDate) : undefined,
    message: message || '',
    status: 'new',
    source: 'website'
  })

  return NextResponse.json({ success: true, data: inquiry })
}

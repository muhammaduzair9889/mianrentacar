import { NextResponse } from 'next/server'
import { verifyAdminFromRequest } from '../../../../lib/auth'
import dbConnect from '../../../../lib/mongodb'
import Booking from '../../../../models/Booking'
import Vehicle from '../../../../models/Vehicle'

export async function GET(req: Request) {
  try {
    await verifyAdminFromRequest(req, ['admin', 'staff'])
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }
  await dbConnect()
  const url = new URL(req.url)
  const from = url.searchParams.get('from')
  const to = url.searchParams.get('to')
  const status = url.searchParams.get('status')
  const filter: any = {}
  // For statistics we want to filter by booking startDate (the rental date),
  // not by createdAt. If from/to are provided, apply them to startDate range.
  if (from) filter.startDate = { $gte: new Date(from) }
  if (to) filter.startDate = Object.assign(filter.startDate || {}, { $lte: new Date(to) })
  if (status && status !== 'all') filter.status = status

  // If no range is provided, return recent bookings (limit to 1000)
  const bookings = await Booking.find(filter)
    .sort({ startDate: -1 })
    .limit(10000)
    .populate('vehicleId', 'name cityId cityName make model')
    .populate('cityId', 'city name')
  return NextResponse.json({ success: true, data: bookings })
}

export async function POST(req: Request) {
  try {
    await verifyAdminFromRequest(req, ['admin'])
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }
  const body = await req.json()
  const { vehicleId, name, email, phone, startDate, endDate, durationAmount, durationUnit, totalPrice, profit, adminNote, status, cityId } = body || {}
  await dbConnect()
  // minimal validation
  if (!vehicleId || !name || !startDate) {
    return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 })
  }
  // Resolve city from vehicle when not explicitly provided
  let resolvedCityId = cityId
  let resolvedCityName = ''
  try {
    if (!resolvedCityId && vehicleId) {
      const vehicle = await Vehicle.findById(vehicleId).select('cityId cityName')
      if (vehicle?.cityId) resolvedCityId = vehicle.cityId
      if (vehicle?.cityName) resolvedCityName = vehicle.cityName
    }
  } catch (err) {
    console.warn('Could not resolve vehicle city for booking', err)
  }

  const bookingData: any = {
    vehicleId,
    cityId: resolvedCityId,
    cityName: resolvedCityName,
    name,
    email: email || '',
    phone: phone || '',
    startDate: new Date(startDate),
    endDate: endDate ? new Date(endDate) : new Date(startDate),
    totalPrice: typeof totalPrice !== 'undefined' ? Number(totalPrice) : 0,
    status: status || 'confirmed'
  }
  if (durationAmount) bookingData.durationAmount = Number(durationAmount)
  if (durationUnit) bookingData.durationUnit = durationUnit
  if (typeof profit !== 'undefined') bookingData.profit = Number(profit)
  if (adminNote) bookingData.adminNote = adminNote

  const booking = await Booking.create(bookingData)
  return NextResponse.json({ success: true, data: booking })
}
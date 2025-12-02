import { NextResponse } from 'next/server'
import { verifyAdminFromRequest } from '../../../../lib/auth'
import dbConnect from '../../../../lib/mongodb'
import Booking from '../../../../models/Booking'

export async function GET(req: Request) {
  try {
    await verifyAdminFromRequest(req)
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }
  await dbConnect()
  const url = new URL(req.url)
  const from = url.searchParams.get('from')
  const to = url.searchParams.get('to')
  const filter: any = {}
  // For statistics we want to filter by booking startDate (the rental date),
  // not by createdAt. If from/to are provided, apply them to startDate range.
  if (from) filter.startDate = { $gte: new Date(from) }
  if (to) filter.startDate = Object.assign(filter.startDate || {}, { $lte: new Date(to) })

  // If no range is provided, return recent bookings (limit to 1000)
  const bookings = await Booking.find(filter).sort({ startDate: -1 }).limit(10000).populate('vehicleId', 'name')
  return NextResponse.json({ success: true, data: bookings })
}

export async function POST(req: Request) {
  try {
    await verifyAdminFromRequest(req)
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }
  const body = await req.json()
  const { vehicleId, name, email, phone, startDate, endDate, durationAmount, durationUnit, totalPrice, profit, adminNote } = body || {}
  await dbConnect()
  // minimal validation
  if (!vehicleId || !name || !startDate) {
    return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 })
  }
  const bookingData: any = {
    vehicleId,
    name,
    email: email || '',
    phone: phone || '',
    startDate: new Date(startDate),
    endDate: endDate ? new Date(endDate) : new Date(startDate),
    totalPrice: typeof totalPrice !== 'undefined' ? Number(totalPrice) : 0,
    status: 'confirmed'
  }
  if (durationAmount) bookingData.durationAmount = Number(durationAmount)
  if (durationUnit) bookingData.durationUnit = durationUnit
  if (typeof profit !== 'undefined') bookingData.profit = Number(profit)
  if (adminNote) bookingData.adminNote = adminNote

  const booking = await Booking.create(bookingData)
  return NextResponse.json({ success: true, data: booking })
}
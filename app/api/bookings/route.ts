import { NextResponse } from 'next/server'
import dbConnect from '../../../lib/mongodb'
import Booking from '../../../models/Booking'
import Vehicle from '../../../models/Vehicle'
import mongoose from 'mongoose'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const vehicleId = url.searchParams.get('vehicleId')
  await dbConnect()
  const q = vehicleId && mongoose.Types.ObjectId.isValid(vehicleId)
    ? Booking.find({ vehicleId }).sort({ createdAt: -1 })
    : Booking.find().sort({ createdAt: -1 })
  const bookings = await q.exec()
  return NextResponse.json({ success: true, data: bookings })
}

export async function POST(req: Request) {
  const body = await req.json()
  const { vehicleId, name, email, phone, startDate, endDate } = body || {}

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

  // Compute total price. If durationAmount/durationUnit provided, use that, otherwise compute from dates (days)
  let totalPrice = 0
  const { durationAmount, durationUnit, profit } = body || {}
  if (durationAmount && durationUnit) {
    // hours -> prorate from pricePerDay, days/weeks -> multiply
    if (durationUnit === 'hours') {
      const hourly = (vehicle.pricePerDay || 0) / 24
      totalPrice = Math.round(hourly * Number(durationAmount))
    } else if (durationUnit === 'weeks') {
      totalPrice = (vehicle.pricePerDay || 0) * Number(durationAmount) * 7
    } else {
      totalPrice = (vehicle.pricePerDay || 0) * Number(durationAmount)
    }
  } else {
    // Days difference (at least 1 day)
    const msPerDay = 1000 * 60 * 60 * 24
    const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / msPerDay) + 1 - 1)
    totalPrice = (vehicle.pricePerDay || 0) * days
  }

  const bookingData: any = {
    vehicleId,
    name,
    email,
    phone,
    startDate: start,
    endDate: end,
    totalPrice,
    status: 'pending'
  }
  if (durationAmount) bookingData.durationAmount = Number(durationAmount)
  if (durationUnit) bookingData.durationUnit = durationUnit
  if (typeof profit !== 'undefined') bookingData.profit = Number(profit)

  const booking = await Booking.create(bookingData)

  return NextResponse.json({ success: true, data: booking })
}
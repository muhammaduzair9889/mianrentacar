import { NextResponse } from 'next/server'
import { verifyAdminFromRequest } from '../../../../lib/auth'
import dbConnect from '../../../../lib/mongodb'
import Inquiry from '../../../../models/Inquiry'
import Location from '../../../../models/Location'
import mongoose from 'mongoose'

export async function GET(req: Request) {
  try {
    await verifyAdminFromRequest(req, ['admin', 'staff'])
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }

  await dbConnect()
  const url = new URL(req.url)
  const status = url.searchParams.get('status')
  const cityId = url.searchParams.get('cityId')
  const limit = Number(url.searchParams.get('limit') || 500)
  const filter: any = {}
  if (status && status !== 'all') filter.status = status
  if (cityId && mongoose.Types.ObjectId.isValid(cityId)) filter.cityId = cityId

  const inquiries = await Inquiry.find(filter)
    .sort({ createdAt: -1 })
    .limit(Math.min(limit, 2000))
    .populate('vehicleId', 'name make model')
    .populate('cityId', 'city name')
    .lean()

  return NextResponse.json({ success: true, data: inquiries })
}

export async function PUT(req: Request) {
  try {
    await verifyAdminFromRequest(req, ['admin'])
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { id, status } = body || {}
  if (!id || !status) {
    return NextResponse.json({ success: false, message: 'Missing id or status' }, { status: 400 })
  }
  if (!['new', 'contacted', 'confirmed', 'cancelled'].includes(status)) {
    return NextResponse.json({ success: false, message: 'Invalid status' }, { status: 400 })
  }

  await dbConnect()
  const updated = await Inquiry.findByIdAndUpdate(id, { status }, { new: true })
  if (!updated) return NextResponse.json({ success: false, message: 'Inquiry not found' }, { status: 404 })
  return NextResponse.json({ success: true, data: updated })
}

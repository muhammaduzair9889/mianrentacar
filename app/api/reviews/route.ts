import { NextResponse } from 'next/server'
import dbConnect from '../../../lib/mongodb'
import Review from '../../../models/Review'
import mongoose from 'mongoose'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const top = Number(url.searchParams.get('top') || 0)
  const vehicleId = url.searchParams.get('vehicleId') || ''
  const admin = url.searchParams.get('admin') === '1'

  await dbConnect()
  const filter: any = {}
  
  // Support both vehicleId and carId for backwards compatibility
  if (vehicleId) {
    try {
      const objectId = new mongoose.Types.ObjectId(vehicleId)
      filter.$or = [
        { vehicleId: objectId },
        { carId: objectId }
      ]
    } catch (err) {
      // Invalid ObjectId format
      return NextResponse.json({ success: true, data: [] })
    }
  }
  
  // only return approved reviews for public endpoints unless admin=1
  if (!admin) filter.approved = true

  let q = Review.find(filter).sort({ featured: -1, rating: -1, createdAt: -1 })
  if (top) q.limit(top)
  const reviews = await q.exec()
  return NextResponse.json({ success: true, data: reviews })
}

export async function POST(req: Request) {
  const body = await req.json()
  const { vehicleId, name, rating, comment } = body || {}

  if (!vehicleId || !name || !rating) {
    return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 })
  }

  await dbConnect()
  // New reviews are created as not approved; admin must approve
  const r = await Review.create({ vehicleId, name, rating, comment, approved: false, featured: false })
  return NextResponse.json({ success: true, data: r })
}
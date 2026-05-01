import { NextResponse } from 'next/server'
import dbConnect from '../../../lib/mongodb'
import Location from '../../../models/Location'

export const dynamic = 'force-dynamic'

export async function GET() {
  await dbConnect()
  const locations = await Location.find({ isActive: true }).sort({ city: 1 }).lean()
  return NextResponse.json({ success: true, data: locations })
}

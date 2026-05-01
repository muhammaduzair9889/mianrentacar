import { NextResponse } from 'next/server'
import { verifyAdminFromRequest } from '../../../../lib/auth'
import dbConnect from '../../../../lib/mongodb'
import Location from '../../../../models/Location'

export async function GET(req: Request) {
  try {
    await verifyAdminFromRequest(req, ['admin', 'staff'])
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }

  await dbConnect()
  const url = new URL(req.url)
  const active = url.searchParams.get('active')
  const filter: any = {}
  if (active === 'true') filter.isActive = true
  const locations = await Location.find(filter).sort({ createdAt: -1 }).lean()
  return NextResponse.json({ success: true, data: locations })
}

export async function POST(req: Request) {
  try {
    await verifyAdminFromRequest(req, ['admin'])
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { name, city, country, address, phone, whatsapp, email, googleMapsUrl, isActive } = body || {}
  if (!name || !city) {
    return NextResponse.json({ success: false, message: 'Name and city are required' }, { status: 400 })
  }

  await dbConnect()
  const loc = await Location.create({ name, city, country, address, phone, whatsapp, email, googleMapsUrl, isActive })
  return NextResponse.json({ success: true, data: loc })
}

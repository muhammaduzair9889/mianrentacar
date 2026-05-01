import { NextResponse } from 'next/server'
import dbConnect from '../../../lib/mongodb'
import Vehicle from '../../../models/Vehicle'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const page = Math.max(1, Number(url.searchParams.get('page') || 1))
  const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get('pageSize') || 12)))
  const sort = url.searchParams.get('sort') || ''
  const filter: any = {}
  // support basic filters as before
  const fuelType = url.searchParams.get('fuelType')
  const transmission = url.searchParams.get('transmission')
  const tags = url.searchParams.get('tags')
  const cityId = url.searchParams.get('cityId')
  const cityName = url.searchParams.get('cityName')
  if (fuelType) filter.fuelType = fuelType
  if (transmission) filter.transmission = transmission
  if (tags) {
    const arr = tags.split(',').map(t => t.trim()).filter(Boolean)
    if (arr.length) filter.tags = { $in: arr }
  }
  if (cityId) filter.cityId = cityId
  if (cityName) filter.cityName = { $regex: new RegExp(cityName, 'i') }

  await dbConnect()
  let q = Vehicle.find(filter)
  if (sort === 'price_asc') q = q.sort({ pricePerDay: 1 })
  else if (sort === 'price_desc') q = q.sort({ pricePerDay: -1 })
  else q = q.sort({ createdAt: -1 })

  const total = await Vehicle.countDocuments(filter)
  q = q.skip((page - 1) * pageSize).limit(pageSize)
  const data = await q.exec()
  return NextResponse.json({ success: true, data, total, page, pageSize })
}

export async function POST(req: Request) {
  // public POST is not enabled; admin should use admin endpoints to create cars
  return NextResponse.json({ success: false, message: 'Use admin endpoints' }, { status: 403 })
}
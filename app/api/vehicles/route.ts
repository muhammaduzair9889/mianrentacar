import { NextResponse } from 'next/server'
import dbConnect from '../../../lib/mongodb'
import Vehicle from '../../../models/Vehicle'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const page = Math.max(1, Number(url.searchParams.get('page') || 1))
  const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get('pageSize') || 9)))
  const sort = url.searchParams.get('sort') || '' // price_asc, price_desc
  const fuelType = url.searchParams.get('fuelType') || ''
  const transmission = url.searchParams.get('transmission') || ''
  const tags = url.searchParams.get('tags') || '' // comma separated

  await dbConnect()

  const filter: any = {}

  if (fuelType) filter.fuelType = fuelType
  if (transmission) filter.transmission = transmission
  if (tags) {
    const tagArr = tags.split(',').map(t => t.trim()).filter(Boolean)
    if (tagArr.length) filter.tags = { $in: tagArr }
  }

  let q = Vehicle.find(filter)
  // sorting
  if (sort === 'price_asc') q = q.sort({ pricePerDay: 1 })
  else if (sort === 'price_desc') q = q.sort({ pricePerDay: -1 })
  else q = q.sort({ createdAt: -1 })

  const total = await Vehicle.countDocuments(filter)
  q = q.skip((page - 1) * pageSize).limit(pageSize)

  const vehicles = await q.exec()
  return NextResponse.json({ success: true, data: vehicles, total, page, pageSize })
}

export async function POST(req: Request) {
  const body = await req.json()
  await dbConnect()
  const v = await Vehicle.create(body)
  return NextResponse.json({ success: true, data: v })
}
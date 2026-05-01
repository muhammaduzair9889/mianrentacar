import { NextResponse } from 'next/server'
import dbConnect from '../../lib/mongodb'
import Vehicle from '../../models/Vehicle'
import Location from '../../models/Location'

export const dynamic = 'force-dynamic'

export async function GET() {
  const base = process.env.NEXT_PUBLIC_BASE_URL || 'https://example.com'
  await dbConnect()
  const vehicles = await Vehicle.find({}, '_id updatedAt').lean()
  const locations = await Location.find({ isActive: true }, 'city').lean()

  const urls: string[] = [
    `${base}/`,
    `${base}/home`,
    `${base}/vehicles`,
    `${base}/contact`,
    `${base}/about`
  ]

  vehicles.forEach(v => {
    urls.push(`${base}/vehicles/${v._id}`)
  })
  locations.forEach(loc => {
    if (loc.city) urls.push(`${base}/city/${encodeURIComponent(loc.city)}`)
  })

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    ${urls.map(u => `<url><loc>${u}</loc></url>`).join('')}
  </urlset>`

  return new NextResponse(xml, {
    status: 200,
    headers: { 'Content-Type': 'application/xml' }
  })
}

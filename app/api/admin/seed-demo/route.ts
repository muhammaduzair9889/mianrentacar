import { NextResponse } from 'next/server'
import dbConnect from '../../../../lib/mongodb'
import Location from '../../../../models/Location'
import User from '../../../../models/User'

export async function POST(req: Request) {
  await dbConnect()

  // Create demo location
  const demoLocData = {
    name: 'Demo Branch',
    city: 'Demo City',
    address: 'Demo Address, Demo City',
    phone: '+923001234567',
    whatsapp: '923001234567',
    email: 'demo@company.com',
    googleMapsUrl: '',
    coordinates: { latitude: 31.5204, longitude: 74.3587 },
    isActive: true
  }

  let location = await Location.findOne({ city: demoLocData.city })
  if (!location) {
    location = await Location.create(demoLocData)
  }

  // Create demo sub-admin user
  const demoEmail = 'demo-subadmin@example.com'
  let user = await User.findOne({ email: demoEmail })
  if (!user) {
    user = await User.create({
      email: demoEmail,
      passwordHash: 'demo-password-hash', // replace later with secure password
      name: 'Demo SubAdmin',
      role: 'sub-admin',
      assignedCities: [location.city || 'Demo City'],
      officeLocation: {
        address: location.address || '',
        city: location.city || '',
        phone: location.phone || '',
        whatsapp: location.whatsapp || '',
        email: location.email || '',
        coordinates: { lat: location.coordinates?.latitude || null, lng: location.coordinates?.longitude || null }
      }
    })
  }

  return NextResponse.json({ success: true, data: { location, user } })
}

import { NextResponse } from 'next/server'
import dbConnect from '../../../lib/mongodb'
import Vehicle from '../../../models/Vehicle'

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const page = Math.max(1, Number(url.searchParams.get('page') || 1))
    const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get('pageSize') || 9)))
    const sort = url.searchParams.get('sort') || '' // price_asc, price_desc
    const fuelType = url.searchParams.get('fuelType') || ''
    const transmission = url.searchParams.get('transmission') || ''
    const tags = url.searchParams.get('tags') || '' // comma separated
    const featured = url.searchParams.get('featured') // true/false
    const available = url.searchParams.get('available') // true/false
    const search = url.searchParams.get('search') || ''
    const cityId = url.searchParams.get('cityId') || ''
    const cityName = url.searchParams.get('cityName') || ''

    await dbConnect()

    const filter: any = {}

    if (fuelType) filter.fuelType = fuelType
    if (transmission) filter.transmission = transmission
    if (featured === 'true') filter.isFeatured = true
    if (available === 'true') filter.isAvailable = true
    if (cityId) filter.cityId = cityId
    if (cityName) filter.cityName = { $regex: cityName, $options: 'i' }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { make: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ]
    }
    
    if (tags) {
      const tagArr = tags.split(',').map(t => t.trim()).filter(Boolean)
      if (tagArr.length) filter.tags = { $in: tagArr }
    }

    let q = Vehicle.find(filter)
    
    // sorting
    if (sort === 'price_asc') q = q.sort({ pricePerDay: 1 })
    else if (sort === 'price_desc') q = q.sort({ pricePerDay: -1 })
    else if (sort === 'year_desc') q = q.sort({ year: -1 })
    else if (sort === 'year_asc') q = q.sort({ year: 1 })
    else q = q.sort({ createdAt: -1 })

    const total = await Vehicle.countDocuments(filter)
    q = q.skip((page - 1) * pageSize).limit(pageSize)

    const vehicles = await q.lean().exec()
    
    // Process each vehicle to ensure images array exists and backward compatibility
    const processedVehicles = vehicles.map((vehicle: any) => {
      // Ensure images array exists
      if (!vehicle.images || !Array.isArray(vehicle.images) || vehicle.images.length === 0) {
        if (vehicle.imageUrl) {
          vehicle.images = [{
            url: vehicle.imageUrl,
            publicId: vehicle.imagePublicId || undefined,
            isPrimary: true
          }]
        } else {
          vehicle.images = []
        }
      }
      
      // Ensure imageUrl is set from images array for backward compatibility
      if (!vehicle.imageUrl && vehicle.images.length > 0) {
        const primaryImage = vehicle.images.find((img: any) => img.isPrimary) || vehicle.images[0]
        vehicle.imageUrl = primaryImage.url
        vehicle.imagePublicId = primaryImage.publicId
      }
      
      return vehicle
    })

    return NextResponse.json({ 
      success: true, 
      data: processedVehicles, 
      total, 
      page, 
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      hasMore: page * pageSize < total
    })
  } catch (error: any) {
    console.error('Error fetching vehicles:', error)
    return NextResponse.json({ 
      success: false, 
      message: 'Failed to fetch vehicles',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    await dbConnect()
    
    // Process images array for public endpoint (similar to admin endpoint)
    let images = body.images || []
    
    if (images.length === 0 && body.imageUrl) {
      images = [{
        url: body.imageUrl,
        publicId: body.imagePublicId || undefined,
        isPrimary: true
      }]
    }
    
    const imageUrl = body.imageUrl || (images.length > 0 ? images[0].url : '')
    const imagePublicId = body.imagePublicId || (images.length > 0 ? images[0].publicId : undefined)
    
    const vehicleData = {
      ...body,
      images: images,
      imageUrl: imageUrl,
      imagePublicId: imagePublicId,
      rentPerDay: body.rentPerDay || body.pricePerDay || 0,
      isAvailable: body.isAvailable !== undefined ? body.isAvailable : true,
      tags: Array.isArray(body.tags) ? body.tags : [],
      features: Array.isArray(body.features) ? body.features : []
    }
    
    const v = await Vehicle.create(vehicleData)
    
    return NextResponse.json({ 
      success: true, 
      data: v,
      message: 'Vehicle created successfully'
    }, { status: 201 })
  } catch (error: any) {
    console.error('Error creating vehicle:', error)
    return NextResponse.json({ 
      success: false, 
      message: error.message || 'Failed to create vehicle'
    }, { status: 500 })
  }
}
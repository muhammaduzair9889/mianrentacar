import { NextResponse } from 'next/server'
import dbConnect from '../../../../lib/mongodb'
import Vehicle from '../../../../models/Vehicle'
import { verifyAdminFromRequest } from '../../../../lib/auth'

type VehicleImage = {
  url: string
  publicId: string
  isPrimary: boolean
}

export async function POST(req: Request) {
  try {
    await verifyAdminFromRequest(req, ['admin'])
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    await dbConnect()
    
    console.log('📥 Creating vehicle - Raw data:', {
      bodyKeys: Object.keys(body),
      imagesCount: body.images?.length || 0,
      hasImageUrl: !!body.imageUrl,
      // Log ALL images, not just first 2
      imagesData: body.images ? JSON.stringify(body.images) : 'none'
    })
    
    // CRITICAL FIX: Process images array - Use body.images as-is
    let images: VehicleImage[] = []
    
    if (Array.isArray(body.images)) {
      // Clean up the images array - remove any invalid entries
      images = body.images
        .filter((img: any) => img && img.url && img.url.trim() !== '')
        .map((img: any) => ({
          url: (img.url || '').trim(),
          publicId: (img.publicId || '').trim(),
          isPrimary: Boolean(img.isPrimary)
        }))
      console.log('✅ Using images array from form:', images.length, 'valid images')
    } 
    // Fallback for backward compatibility (legacy single image)
    else if (body.imageUrl && body.imageUrl.trim() !== '') {
      images = [{
        url: body.imageUrl.trim(),
        publicId: (body.imagePublicId || '').trim(),
        isPrimary: true
      }]
      console.log('⚠️ Using single image for backward compatibility')
    }
    
    // CRITICAL: Ensure at least one image is primary
    if (images.length > 0) {
      const hasPrimary = images.some((img: VehicleImage) => img.isPrimary)
      if (!hasPrimary) {
        images[0].isPrimary = true
      }
    }
    
    // Get primary image for backward compatibility fields
    const primaryImage = images.find(img => img.isPrimary) || images[0]
    const imageUrl = primaryImage?.url || body.imageUrl || ''
    const imagePublicId = primaryImage?.publicId || body.imagePublicId || ''
    
    // CRITICAL: Log processed images
    console.log('📸 Processed images for save:', {
      total: images.length,
      primaryExists: !!primaryImage,
      primaryUrl: imageUrl,
      allImages: images.map((img: VehicleImage, i: number) => `${i + 1}: ${img.url}${img.isPrimary ? ' (primary)' : ''}`)
    })
    
    // CRITICAL: Prepare vehicle data with safe cleanup
    const vehicleData: any = {
      // Basic info
      name: (body.name || '').trim(),
      make: (body.make || '').trim(),
      model: (body.model || '').trim(),
      year: parseInt(body.year) || new Date().getFullYear(),
      
      // Description
      shortDescription: (body.shortDescription || '').trim(),
      description: (body.description || '').trim(),
      damageNotes: (body.damageNotes || '').trim(),
      
      // Pricing
      pricePerDay: parseFloat(body.pricePerDay) || parseFloat(body.rentPerDay) || 0,
      rentPerDay: parseFloat(body.rentPerDay) || parseFloat(body.pricePerDay) || 0,
      rentPerWeek: body.rentPerWeek ? parseFloat(body.rentPerWeek) : 0,
      rentPerMonth: body.rentPerMonth ? parseFloat(body.rentPerMonth) : 0,
      
      // CRITICAL: Images array - ALWAYS include, even if empty
      images: images,
      imageUrl: imageUrl,
      imagePublicId: imagePublicId,
      
      // Features & tags
      tags: Array.isArray(body.tags) ? body.tags.map((t: string) => t.trim()).filter(Boolean) : [],
      features: Array.isArray(body.features) ? body.features.map((f: string) => f.trim()).filter(Boolean) : [],
      
      // Specifications
      fuelType: (body.fuelType || 'Petrol').trim(),
      transmission: (body.transmission || 'Manual').trim(),
      seats: parseInt(body.seats) || 5,
      ac: body.ac !== undefined ? (body.ac === true || body.ac === 'true') : true,
      
      // Availability
      isAvailable: body.isAvailable !== undefined ? (body.isAvailable === true || body.isAvailable === 'true') : true,
      
      // Contact
      phoneNumber: (body.phoneNumber || '').trim(),
      whatsappNumber: (body.whatsappNumber || '').trim(),
      cityId: body.cityId || undefined,
      cityName: (body.cityName || '').trim(),
      
      // Additional details
      engineCapacity: (body.engineCapacity || '').trim(),
      mileage: (body.mileage || '').trim(),
      color: (body.color || '').trim(),
      location: (body.location || '').trim(),
      registrationNumber: (body.registrationNumber || '').trim(),
      
      // Timestamps
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    // CRITICAL: Safe cleanup - only remove truly undefined/null, NOT empty arrays
    const safeCleanup = (obj: any) => {
      const cleaned = { ...obj }
      Object.keys(cleaned).forEach(key => {
        // Keep arrays (even empty), only remove undefined/null
        if (cleaned[key] === undefined || cleaned[key] === null) {
          delete cleaned[key]
        }
      })
      return cleaned
    }
    
    const finalVehicleData = safeCleanup(vehicleData)
    
    console.log('🚀 Final vehicle data before save:', {
      imagesCount: finalVehicleData.images?.length || 0,
      imageUrl: finalVehicleData.imageUrl,
      hasImagesField: !!finalVehicleData.images,
      allImages: finalVehicleData.images?.map((img: VehicleImage) => img.url) || []
    })
    
    const car = await Vehicle.create(finalVehicleData)
    
    console.log('✅ Vehicle created successfully:', {
      id: car._id,
      imagesCount: car.images?.length || 0,
      savedImages: car.images ? car.images.map((img: VehicleImage) => img.url) : []
    })
    
    return NextResponse.json({ 
      success: true, 
      data: car,
      message: 'Vehicle created successfully'
    }, { status: 201 })
  } catch (error: any) {
    console.error('❌ Error creating vehicle:', error)
    return NextResponse.json({ 
      success: false, 
      message: error.message || 'Failed to create vehicle',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 })
  }
}
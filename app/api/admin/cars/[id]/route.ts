import { NextResponse } from 'next/server'
import dbConnect from '../../../../../lib/mongodb'
import Vehicle from '../../../../../models/Vehicle'
import { verifyAdminFromRequest } from '../../../../../lib/auth'
import mongoose from 'mongoose'

type VehicleImage = {
  url: string
  publicId: string
  isPrimary: boolean
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    await verifyAdminFromRequest(req, ['admin'])
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    await dbConnect()
    
    console.log('📝 Updating vehicle - Raw data:', {
      id: params.id,
      bodyKeys: Object.keys(body),
      imagesCount: body.images?.length || 0,
      imagesData: body.images ? JSON.stringify(body.images) : 'none'
    })
    
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ 
        success: false, 
        message: 'Invalid vehicle ID' 
      }, { status: 400 })
    }
    
    // Check if vehicle exists
    const existingVehicle = await Vehicle.findById(params.id)
    if (!existingVehicle) {
      return NextResponse.json({ 
        success: false, 
        message: 'Vehicle not found' 
      }, { status: 404 })
    }
    
    // CRITICAL FIX: Process images array
    let images: VehicleImage[] = []
    
    // Use images from request if provided (from form) - REPLACE ALL images
    if (Array.isArray(body.images)) {
      // Clean and validate images
      images = body.images
        .filter((img: any) => img && img.url && img.url.trim() !== '')
        .map((img: any) => ({
          url: (img.url || '').trim(),
          publicId: (img.publicId || '').trim(),
          isPrimary: Boolean(img.isPrimary)
        }))
      console.log('✅ Using images array from request:', images.length, 'valid images')
    }
    // If no images in request (edit without changing images), keep existing
    else if (existingVehicle.images && existingVehicle.images.length > 0) {
      images = existingVehicle.images.map((img: any) => ({
        url: img.url || '',
        publicId: img.publicId || '',
        isPrimary: Boolean(img.isPrimary)
      }))
      console.log('🔄 Keeping existing images:', images.length, 'images')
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
    const imageUrl = primaryImage?.url || body.imageUrl || existingVehicle.imageUrl || ''
    const imagePublicId = primaryImage?.publicId || body.imagePublicId || existingVehicle.imagePublicId || ''
    
    console.log('📸 Processed images for update:', {
      total: images.length,
      primaryUrl: imageUrl,
      allImages: images.map((img: VehicleImage, i: number) => `${i + 1}: ${img.url}${img.isPrimary ? ' (primary)' : ''}`)
    })
    
    // CRITICAL: Prepare update data with safe cleanup
    const updateData: any = {
      // Basic info
      name: body.name !== undefined ? String(body.name).trim() : existingVehicle.name,
      make: body.make !== undefined ? String(body.make).trim() : existingVehicle.make,
      model: body.model !== undefined ? String(body.model).trim() : existingVehicle.model,
      year: body.year !== undefined ? parseInt(body.year) : existingVehicle.year,
      
      // Description
      shortDescription: body.shortDescription !== undefined ? String(body.shortDescription).trim() : existingVehicle.shortDescription,
      description: body.description !== undefined ? String(body.description).trim() : existingVehicle.description,
      damageNotes: body.damageNotes !== undefined ? String(body.damageNotes).trim() : existingVehicle.damageNotes,
      
      // Pricing
      pricePerDay: body.pricePerDay !== undefined ? parseFloat(body.pricePerDay) : existingVehicle.pricePerDay,
      rentPerDay: body.rentPerDay !== undefined ? parseFloat(body.rentPerDay) : 
                 (body.pricePerDay !== undefined ? parseFloat(body.pricePerDay) : existingVehicle.rentPerDay),
      rentPerWeek: body.rentPerWeek !== undefined ? parseFloat(body.rentPerWeek) : existingVehicle.rentPerWeek,
      rentPerMonth: body.rentPerMonth !== undefined ? parseFloat(body.rentPerMonth) : existingVehicle.rentPerMonth,
      
      // CRITICAL: Images - ALWAYS include the processed array
      images: images,
      imageUrl: imageUrl,
      imagePublicId: imagePublicId,
      
      // Features & tags
      tags: body.tags !== undefined ? 
        (Array.isArray(body.tags) ? body.tags.map((t: string) => String(t).trim()).filter(Boolean) : []) 
        : existingVehicle.tags,
      features: body.features !== undefined ? 
        (Array.isArray(body.features) ? body.features.map((f: string) => String(f).trim()).filter(Boolean) : []) 
        : existingVehicle.features,
      
      // Specifications
      fuelType: body.fuelType !== undefined ? String(body.fuelType).trim() : existingVehicle.fuelType,
      transmission: body.transmission !== undefined ? String(body.transmission).trim() : existingVehicle.transmission,
      seats: body.seats !== undefined ? parseInt(body.seats) : existingVehicle.seats,
      ac: body.ac !== undefined ? (body.ac === true || body.ac === 'true') : existingVehicle.ac,
      
      // Availability
      isAvailable: body.isAvailable !== undefined ? (body.isAvailable === true || body.isAvailable === 'true') : existingVehicle.isAvailable,
      
      // Contact
      phoneNumber: body.phoneNumber !== undefined ? String(body.phoneNumber).trim() : existingVehicle.phoneNumber,
      whatsappNumber: body.whatsappNumber !== undefined ? String(body.whatsappNumber).trim() : existingVehicle.whatsappNumber,
      cityId: body.cityId !== undefined ? body.cityId : existingVehicle.cityId,
      cityName: body.cityName !== undefined ? String(body.cityName).trim() : existingVehicle.cityName,
      
      // Additional details
      engineCapacity: body.engineCapacity !== undefined ? String(body.engineCapacity).trim() : existingVehicle.engineCapacity,
      mileage: body.mileage !== undefined ? String(body.mileage).trim() : existingVehicle.mileage,
      color: body.color !== undefined ? String(body.color).trim() : existingVehicle.color,
      location: body.location !== undefined ? String(body.location).trim() : existingVehicle.location,
      registrationNumber: body.registrationNumber !== undefined ? String(body.registrationNumber).trim() : existingVehicle.registrationNumber,
      
      // Timestamp
      updatedAt: new Date()
    }
    
    // CRITICAL: Safe cleanup - only remove undefined/null, NOT empty arrays
    Object.keys(updateData).forEach(key => {
      // Keep arrays (even empty), only remove undefined/null
      if (updateData[key] === undefined || updateData[key] === null) {
        delete updateData[key]
      }
    })
    
    console.log('🚀 Updating vehicle with:', {
      imagesCount: updateData.images?.length || 0,
      imageUrl: updateData.imageUrl,
      hasImagesField: !!updateData.images,
      allImages: updateData.images?.map((img: VehicleImage) => img.url) || []
    })
    
    const updated = await Vehicle.findByIdAndUpdate(
      params.id, 
      updateData, 
      { 
        new: true, 
        runValidators: true 
      }
    )
    
    if (!updated) {
      return NextResponse.json({ 
        success: false, 
        message: 'Vehicle not found after update' 
      }, { status: 404 })
    }
    
    console.log('✅ Vehicle updated successfully:', {
      id: updated._id,
      imagesCount: updated.images?.length || 0,
      savedImages: updated.images ? updated.images.map((img: VehicleImage) => img.url) : []
    })
    
    return NextResponse.json({ 
      success: true, 
      data: updated,
      message: 'Vehicle updated successfully'
    })
  } catch (error: any) {
    console.error('❌ Error updating vehicle:', error)
    return NextResponse.json({ 
      success: false, 
      message: error.message || 'Failed to update vehicle',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 })
  }
}
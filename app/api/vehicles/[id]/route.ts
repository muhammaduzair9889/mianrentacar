import { NextResponse } from 'next/server'
import dbConnect from '../../../../lib/mongodb'
import Vehicle from '../../../../models/Vehicle'
import mongoose from 'mongoose'

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ 
        success: false, 
        message: 'Invalid vehicle ID' 
      }, { status: 400 })
    }
    
    const v = await Vehicle.findById(params.id)
    
    if (!v) {
      return NextResponse.json({ 
        success: false, 
        message: 'Vehicle not found' 
      }, { status: 404 })
    }
    
    // Convert to plain object and ensure images array exists
    const vehicleData = v.toObject ? v.toObject() : v
    
    // Ensure backward compatibility: if no images array but imageUrl exists, create images array
    if (!vehicleData.images || !Array.isArray(vehicleData.images) || vehicleData.images.length === 0) {
      if (vehicleData.imageUrl) {
        vehicleData.images = [{
          url: vehicleData.imageUrl,
          publicId: vehicleData.imagePublicId || undefined,
          isPrimary: true
        }]
      } else {
        vehicleData.images = []
      }
    }
    
    // Ensure imageUrl is set from images array for backward compatibility
    if (!vehicleData.imageUrl && vehicleData.images.length > 0) {
      const primaryImage = vehicleData.images.find((img: any) => img.isPrimary) || vehicleData.images[0]
      vehicleData.imageUrl = primaryImage.url
      vehicleData.imagePublicId = primaryImage.publicId
    }
    
    return NextResponse.json({ 
      success: true, 
      data: vehicleData 
    })
  } catch (error: any) {
    console.error('Error fetching vehicle:', error)
    return NextResponse.json({ 
      success: false, 
      message: 'Failed to fetch vehicle',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ 
        success: false, 
        message: 'Invalid vehicle ID' 
      }, { status: 400 })
    }
    
    const deleted = await Vehicle.findByIdAndDelete(params.id)
    
    if (!deleted) {
      return NextResponse.json({ 
        success: false, 
        message: 'Vehicle not found' 
      }, { status: 404 })
    }
    
    return NextResponse.json({ 
      success: true,
      message: 'Vehicle deleted successfully' 
    })
  } catch (error: any) {
    console.error('Error deleting vehicle:', error)
    return NextResponse.json({ 
      success: false, 
      message: error.message || 'Failed to delete vehicle'
    }, { status: 500 })
  }
}
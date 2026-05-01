import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '../../../../../lib/mongodb'
import User from '../../../../../models/User'
import { verifyAdminFromRequest } from '../../../../../lib/auth'

async function verifyAdmin(req: NextRequest) {
  return verifyAdminFromRequest(req, ['super-admin', 'admin'])
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    await verifyAdmin(req)
    
    const subAdmin = await User.findById(params.id).select('-passwordHash')
    if (!subAdmin) {
      return NextResponse.json({ error: 'Sub-admin not found' }, { status: 404 })
    }
    
    return NextResponse.json({ success: true, data: subAdmin })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 401 })
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const admin = await verifyAdmin(req)
    const { name, assignedCities, officeLocation, status } = await req.json()
    
    const subAdmin = await User.findById(params.id)
    if (!subAdmin || subAdmin.createdBy.toString() !== admin._id.toString()) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }
    
    if (name) subAdmin.name = name
    if (assignedCities) subAdmin.assignedCities = assignedCities
    if (officeLocation) subAdmin.officeLocation = officeLocation
    if (status) subAdmin.status = status
    
    await subAdmin.save()
    
    return NextResponse.json({ success: true, data: subAdmin })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const admin = await verifyAdmin(req)
    
    const subAdmin = await User.findById(params.id)
    if (!subAdmin || subAdmin.createdBy.toString() !== admin._id.toString()) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }
    
    await User.deleteOne({ _id: params.id })
    
    return NextResponse.json({ success: true, message: 'Sub-admin deleted' })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }
}

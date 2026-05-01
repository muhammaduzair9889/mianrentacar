import { NextResponse } from 'next/server'
import { verifyAdminFromRequest } from '../../../../../lib/auth'
import dbConnect from '../../../../../lib/mongodb'
import Location from '../../../../../models/Location'
import mongoose from 'mongoose'

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    await verifyAdminFromRequest(req, ['admin'])
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }

  const id = params.id
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, message: 'Invalid id' }, { status: 400 })
  }

  const body = await req.json()
  await dbConnect()
  const updated = await Location.findByIdAndUpdate(id, body, { new: true })
  if (!updated) return NextResponse.json({ success: false, message: 'Location not found' }, { status: 404 })
  return NextResponse.json({ success: true, data: updated })
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    await verifyAdminFromRequest(req, ['admin'])
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }

  const id = params.id
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, message: 'Invalid id' }, { status: 400 })
  }

  await dbConnect()
  await Location.findByIdAndDelete(id)
  return NextResponse.json({ success: true })
}

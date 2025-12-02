import { NextResponse } from 'next/server'
import dbConnect from '../../../../../lib/mongodb'
import Vehicle from '../../../../../models/Vehicle'
import { verifyAdminFromRequest } from '../../../../../lib/auth'
import mongoose from 'mongoose'

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    await verifyAdminFromRequest(req)
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  await dbConnect()
  if (!mongoose.Types.ObjectId.isValid(params.id)) return NextResponse.json({ success: false }, { status: 400 })
  const updated = await Vehicle.findByIdAndUpdate(params.id, body, { new: true })
  return NextResponse.json({ success: true, data: updated })
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    await verifyAdminFromRequest(req)
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }

  await dbConnect()
  const id = params.id
  await Vehicle.findByIdAndDelete(id)
  return NextResponse.json({ success: true })
}
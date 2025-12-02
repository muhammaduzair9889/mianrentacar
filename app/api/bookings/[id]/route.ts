import { NextResponse } from 'next/server'
import dbConnect from '../../../../lib/mongodb'
import Booking from '../../../../models/Booking'
import mongoose from 'mongoose'

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json()
  await dbConnect()
  if (!mongoose.Types.ObjectId.isValid(params.id)) return NextResponse.json({ success: false }, { status: 400 })
  const updated = await Booking.findByIdAndUpdate(params.id, { status: body.status }, { new: true })
  return NextResponse.json({ success: true, data: updated })
}
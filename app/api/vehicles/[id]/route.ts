import { NextResponse } from 'next/server'
import dbConnect from '../../../../lib/mongodb'
import Vehicle from '../../../../models/Vehicle'
import mongoose from 'mongoose'

export async function GET(req: Request, { params }: { params: { id: string } }) {
  await dbConnect()
  if (!mongoose.Types.ObjectId.isValid(params.id)) return NextResponse.json({ success: false }, { status: 400 })
  const v = await Vehicle.findById(params.id)
  if (!v) return NextResponse.json({ success: false }, { status: 404 })
  return NextResponse.json({ success: true, data: v })
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  await dbConnect()
  await Vehicle.findByIdAndDelete(params.id)
  return NextResponse.json({ success: true })
}
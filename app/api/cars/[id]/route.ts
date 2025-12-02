import { NextResponse } from 'next/server'
import dbConnect from '../../../../lib/mongodb'
import Vehicle from '../../../../models/Vehicle'
import mongoose from 'mongoose'

export async function GET(req: Request, { params }: { params: { id: string } }) {
  await dbConnect()
  if (!mongoose.Types.ObjectId.isValid(params.id)) return NextResponse.json({ success: false }, { status: 400 })
  const car = await Vehicle.findById(params.id)
  if (!car) return NextResponse.json({ success: false }, { status: 404 })
  return NextResponse.json({ success: true, data: car })
}
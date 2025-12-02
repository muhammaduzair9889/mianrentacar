import { NextResponse } from 'next/server'
import dbConnect from '../../../../lib/mongodb'
import Vehicle from '../../../../models/Vehicle'
import { verifyAdminFromRequest } from '../../../../lib/auth'

export async function POST(req: Request) {
  try {
    await verifyAdminFromRequest(req)
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  await dbConnect()
  const car = await Vehicle.create(body)
  return NextResponse.json({ success: true, data: car })
}
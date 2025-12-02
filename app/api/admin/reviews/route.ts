import { NextResponse } from 'next/server'
import dbConnect from '../../../../lib/mongodb'
import Review from '../../../../models/Review'
import { verifyAdminFromRequest } from '../../../../lib/auth'

export async function GET(req: Request) {
  try {
    await verifyAdminFromRequest(req)
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }
  await dbConnect()
  const reviews = await Review.find().sort({ createdAt: -1 }).limit(500)
  return NextResponse.json({ success: true, data: reviews })
}
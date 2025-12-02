import { NextResponse } from 'next/server'
import { verifyAdminFromRequest } from '../../../../../lib/auth'
import dbConnect from '../../../../../lib/mongodb'
import Review from '../../../../../models/Review'

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    await verifyAdminFromRequest(req)
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }
  await dbConnect()
  await Review.findByIdAndDelete(params.id)
  return NextResponse.json({ success: true })
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    await verifyAdminFromRequest(req)
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  await dbConnect()
  const update: any = {}
  if (typeof body.approved === 'boolean') update.approved = body.approved
  if (typeof body.featured === 'boolean') update.featured = body.featured
  if (body.rating !== undefined) update.rating = body.rating
  if (body.comment !== undefined) update.comment = body.comment
  if (body.title !== undefined) update.title = body.title

  const updated = await Review.findByIdAndUpdate(params.id, { $set: update }, { new: true })
  return NextResponse.json({ success: true, data: updated })
}
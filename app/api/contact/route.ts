import { NextResponse } from 'next/server'
import dbConnect from '../../../lib/mongodb'
import Contact from '../../../models/Contact'

export async function POST(req: Request) {
  const body = await req.json()
  const { name, email, message, phone } = body || {}

  if (!name || !email || !message) {
    return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 })
  }

  await dbConnect()
  const c = await Contact.create({ name, email, message, phone })
  return NextResponse.json({ success: true, data: c })
}

export async function GET() {
  await dbConnect()
  const contacts = await Contact.find().sort({ createdAt: -1 }).limit(50)
  return NextResponse.json({ success: true, data: contacts })
}
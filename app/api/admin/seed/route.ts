// DEV ONLY: creates the admin account with the provided credentials if not present
import { NextResponse } from 'next/server'
import dbConnect from '../../../../lib/mongodb'
import User from '../../../../models/User'
import bcrypt from 'bcryptjs'

export async function POST(req: Request) {
  await dbConnect()
  const existing = await User.findOne({ email: 'nadeemhassan8695@gmail.com' })
  if (existing) {
    return NextResponse.json({ success: true, message: 'Admin already exists' })
  }
  const password = 'sysconfig@958' // from user-provided credentials (dev only)
  const hash = await bcrypt.hash(password, 10)
  const user = await User.create({
    email: 'nadeemhassan8695@gmail.com',
    passwordHash: hash,
    name: 'Nadeem Hassan',
    role: 'admin'
  })
  return NextResponse.json({ success: true, data: { email: user.email, name: user.name } })
}
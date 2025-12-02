import { NextResponse } from 'next/server'
import dbConnect from '../../../../lib/mongodb'
import User from '../../../../models/User'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
const JWT_SECRET = process.env.JWT_SECRET || 'devsecret'

export async function POST(req: Request) {
  const { email, password } = await req.json()
  await dbConnect()
  const user = await User.findOne({ email })
  if (!user) return NextResponse.json({ success: false }, { status: 401 })
  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) return NextResponse.json({ success: false }, { status: 401 })

  const token = jwt.sign({ sub: String(user._id), role: user.role }, JWT_SECRET, { expiresIn: '7d' })

  const res = NextResponse.json({ success: true })
  res.cookies.set('token', token, { httpOnly: true, path: '/', sameSite: 'lax' })
  return res
}
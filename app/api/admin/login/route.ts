import { NextResponse } from 'next/server'
import dbConnect from '../../../../lib/mongodb'
import User from '../../../../models/User'
import bcrypt from 'bcryptjs'
import { signAdminToken, ADMIN_TOKEN_NAME } from '../../../../lib/auth'

export async function POST(req: Request) {
  const body = await req.json()
  const { email, password } = body || {}
  if (!email || !password) {
    return NextResponse.json({ success: false, message: 'Missing' }, { status: 400 })
  }

  await dbConnect()
  const user = await User.findOne({ email })
  if (!user) return NextResponse.json({ success: false, message: 'Invalid credentials' }, { status: 401 })

  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) return NextResponse.json({ success: false, message: 'Invalid credentials' }, { status: 401 })

  const token = signAdminToken(user)
  const res = NextResponse.json({ success: true })
  res.cookies.set(ADMIN_TOKEN_NAME, token, { 
    httpOnly: true, 
    path: '/', 
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7
  })
  return res
}
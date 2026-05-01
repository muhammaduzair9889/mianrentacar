import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '../../../../lib/mongodb'
import User from '../../../../models/User'
import { verifyAdminFromRequest } from '../../../../lib/auth'

async function verifyAdmin(req: NextRequest) {
  return verifyAdminFromRequest(req, ['super-admin', 'admin'])
}

export async function GET(req: NextRequest) {
  try {
    await dbConnect()
    const admin = await verifyAdmin(req)
    
    const subAdmins = await User.find({
      role: 'sub-admin',
      createdBy: admin._id
    }).select('-passwordHash')
    
    return NextResponse.json({ success: true, data: subAdmins })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 401 })
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect()
    const admin = await verifyAdmin(req)
    const { email, password, name, assignedCities } = await req.json()
    
    // Check if user exists
    const existing = await User.findOne({ email })
    if (existing) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 })
    }
    
    // Hash password
    const bcrypt = require('bcryptjs')
    const hash = await bcrypt.hash(password, 10)
    
    const subAdmin = await User.create({
      email,
      passwordHash: hash,
      name,
      role: 'sub-admin',
      assignedCities,
      createdBy: admin._id,
      status: 'active'
    })
    
    return NextResponse.json({ success: true, data: subAdmin })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }
}

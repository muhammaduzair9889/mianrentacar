import { NextResponse } from 'next/server'
import { verifyAdminFromRequest } from '../../../../lib/auth'

export async function GET(req: Request) {
  try {
    const admin = await verifyAdminFromRequest(req)
    // return safe fields
    return NextResponse.json({ success: true, data: { email: admin.email, name: admin.name, role: admin.role } })
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }
}
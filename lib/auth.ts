import jwt from 'jsonwebtoken'
import User from '../models/User'
import { parse as parseCookie } from 'cookie'

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret'
const TOKEN_NAME = 'admin_token'

export async function verifyAdminFromRequest(req: Request, allowedRoles: string[] = ['admin', 'staff']): Promise<any> {
  const cookieHeader = req.headers.get('cookie') || ''
  const cookies = parseCookie(cookieHeader || '')
  const token = cookies[TOKEN_NAME]
  if (!token) throw new Error('No token')

  let payload: any
  try {
    payload = jwt.verify(token, JWT_SECRET)
  } catch (err) {
    throw new Error('Invalid token')
  }
  const user = await User.findById(payload.sub).lean() as any
  if (!user) throw new Error('Admin not found')
  if (allowedRoles.length && !allowedRoles.includes(user.role)) {
    throw new Error('Forbidden')
  }
  return user
}

export function signAdminToken(user: any) {
  const token = jwt.sign({ sub: String(user._id), role: user.role }, JWT_SECRET, { expiresIn: '7d' })
  return token
}

export const ADMIN_TOKEN_NAME = TOKEN_NAME
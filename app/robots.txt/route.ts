import { NextResponse } from 'next/server'

export async function GET() {
  const base = process.env.NEXT_PUBLIC_BASE_URL || 'https://example.com'
  const body = `User-agent: *
Allow: /
Sitemap: ${base}/sitemap.xml`
  return new NextResponse(body, {
    status: 200,
    headers: { 'Content-Type': 'text/plain' }
  })
}

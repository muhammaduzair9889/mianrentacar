import { NextResponse } from 'next/server'
import cloudinary from '../../../../lib/cloudinary'

export async function POST(req: Request) {
  // Accept multipart/form-data with field name "file"
  try {
    const formData = await req.formData()
    const file = formData.get('file') as any
    if (!file) return NextResponse.json({ success: false, message: 'No file' }, { status: 400 })

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const base64 = buffer.toString('base64')
    const dataUri = `data:${file.type};base64,${base64}`

    const result = await cloudinary.uploader.upload(dataUri, { folder: 'main-rent-a-cars' })
    return NextResponse.json({ success: true, data: { secure_url: result.secure_url, public_id: result.public_id } })
  } catch (err: any) {
    console.error('cloud upload error', err)
    return NextResponse.json({ success: false, message: err?.message || 'Upload failed' }, { status: 500 })
  }
}
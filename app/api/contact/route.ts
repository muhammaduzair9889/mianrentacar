import { NextResponse } from 'next/server'
import dbConnect from '../../../lib/mongodb'
import Contact from '../../../models/Contact'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { name, email, message, phone, subject } = body || {}

    // Validate required fields
    if (!name || !email || !message || !subject) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields: name, email, subject, and message are required' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email address format' },
        { status: 400 }
      )
    }

    await dbConnect()
    
    // Save to database
    const contact = await Contact.create({
      name,
      email,
      phone: phone || 'Not provided',
      subject,
      message,
      submittedAt: new Date(),
      status: 'pending'
    })

    // Optional: Send email notification (uncomment if you have email setup)
    /*
    await sendEmailNotification({
      to: 'info@mainrentacars.com',
      subject: `New Contact Form Submission: ${subject}`,
      text: `
        New contact form submission:
        Name: ${name}
        Email: ${email}
        Phone: ${phone || 'Not provided'}
        Subject: ${subject}
        Message: ${message}
        Submitted at: ${new Date().toISOString()}
      `
    })
    */

    return NextResponse.json({
      success: true,
      message: 'Contact form submitted successfully',
      data: {
        id: contact._id,
        name: contact.name,
        email: contact.email,
        subject: contact.subject,
        submittedAt: contact.submittedAt
      }
    }, { status: 201 })

  } catch (error: any) {
    console.error('Contact form submission error:', error)
    
    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, message: 'Duplicate submission detected' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { success: false, message: 'Internal server error. Please try again later.' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    await dbConnect()
    const contacts = await Contact.find()
      .sort({ submittedAt: -1 })
      .limit(50)
      .select('-__v') // Exclude version key
    
    return NextResponse.json({
      success: true,
      count: contacts.length,
      data: contacts
    })
  } catch (error) {
    console.error('Error fetching contacts:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to fetch contacts' },
      { status: 500 }
    )
  }
}

// Optional: Add PUT/DELETE endpoints for admin panel
export async function PUT(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    const body = await req.json()

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Contact ID is required' },
        { status: 400 }
      )
    }

    await dbConnect()
    const contact = await Contact.findByIdAndUpdate(
      id,
      { ...body, updatedAt: new Date() },
      { new: true, runValidators: true }
    )

    if (!contact) {
      return NextResponse.json(
        { success: false, message: 'Contact not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Contact updated successfully',
      data: contact
    })
  } catch (error) {
    console.error('Error updating contact:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to update contact' },
      { status: 500 }
    )
  }
}
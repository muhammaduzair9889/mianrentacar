'use client'

import { useForm } from 'react-hook-form'
import { useState } from 'react'

interface ContactFormData {
  name: string
  email: string
  phone: string
  message: string
  subject: string
}

export default function ContactPage() {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ContactFormData>()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const onSubmit = async (data: ContactFormData) => {
    setLoading(true)
    setMessage(null)
    
    try {
      // First, save to database via API
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      const json = await res.json()
      
      if (res.ok) {
        // Create WhatsApp message with all contact info
        const whatsappMessage = encodeURIComponent(
          `🚗 *New Contact Form Submission* 🚗\n\n` +
          `📋 *Name:* ${data.name}\n` +
          `📧 *Email:* ${data.email}\n` +
          `📱 *Phone:* ${data.phone || 'Not provided'}\n` +
          `📝 *Subject:* ${data.subject}\n\n` +
          `💬 *Message:*\n${data.message}\n\n` +
          `📅 *Submitted on:* ${new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })}`
        )
        
        const whatsappNumber = '923204813073'
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`
        
        // Open WhatsApp in new tab
        window.open(whatsappUrl, '_blank')
        
        setMessage({
          text: 'Message sent successfully! Opening WhatsApp to send details...',
          type: 'success'
        })
        reset()
      } else {
        setMessage({
          text: json?.message || 'Failed to send message. Please try again.',
          type: 'error'
        })
      }
    } catch (err) {
      setMessage({
        text: 'Network error. Please check your connection and try again.',
        type: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  // Colors matching homepage theme
  const theme = {
    primary: "#2563eb",
    secondary: "#3b82f6",
    accent: "#60a5fa",
    background: "#f8fafc",
    border: "#dbeafe",
    textPrimary: "#1e293b",
    textSecondary: "#64748b",
    blue100: "#dbeafe",
    blue600: "#2563eb",
    cyan600: "#0891b2",
    green500: "#10b981",
    red500: "#ef4444",
    amber500: "#f59e0b",
    purple500: "#8b5cf6",
    gray200: "#e5e7eb",
    gray300: "#d1d5db",
    gray400: "#9ca3af",
    gray500: "#6b7280",
    gray600: "#4b5563",
    gray700: "#374151",
  }

  const contactInfo = [
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
        </svg>
      ),
      title: "Phone Number",
      details: "+92 320 4813073",
      href: "tel:+923204813073",
      color: "bg-blue-100 text-blue-600"
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
        </svg>
      ),
      title: "Email Address",
      details: "muhammaduzair9889@gmail.com",
      href: "mailto:muhammaduzair9889@gmail.com",
      color: "bg-blue-100 text-blue-600"
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
        </svg>
      ),
      title: "Office Location",
      details: "Dilsshad Street, Daroghe Wala, Lahore",
      href: "https://maps.app.goo.gl/UWysnKHVSpLnRE937?g_st=aw",
      color: "bg-blue-100 text-blue-600"
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: "Business Hours",
      details: "Mon-Sun: 8:00 AM - 11:00 PM",
      color: "bg-blue-100 text-blue-600"
    }
  ]

  const socialLinks = [
    {
      name: "Facebook",
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
        </svg>
      ),
      href: "https://facebook.com/yourprofile",
      color: "bg-blue-600 text-white hover:bg-blue-700"
    },
    {
      name: "Instagram",
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" />
        </svg>
      ),
      href: "https://instagram.com/yourprofile",
      color: "bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white hover:opacity-90"
    },
    {
      name: "TikTok",
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
        </svg>
      ),
      href: "https://tiktok.com/@yourprofile",
      color: "bg-gray-900 text-white hover:bg-black"
    },
    {
      name: "WhatsApp",
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path fillRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 1.986.625 3.827 1.688 5.343L2 22l4.657-1.688A9.946 9.946 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18a8 8 0 01-4.147-1.106L6.5 19.5l.606-1.653A7.96 7.96 0 014 12c0-4.418 3.582-8 8-8s8 3.582 8 8-3.582 8-8 8zm3.5-11.5c-.21 0-.42.01-.628.04a.75.75 0 01-.112-1.492 5.5 5.5 0 016.028 6.028.75.75 0 01-1.492.112A4 4 0 0015.5 8.5zm-2 2a.75.75 0 01.75.75 1 1 0 002 0 2.75 2.75 0 10-2.75 2.75.75.75 0 010-1.5 1.25 1.25 0 110-2.5.75.75 0 01.75-.75z" clipRule="evenodd" />
        </svg>
      ),
      href: "https://wa.me/923204813073",
      color: "bg-green-500 text-white hover:bg-green-600"
    }
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Animated Background Elements matching homepage */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Hero Section matching homepage style */}
      <div className="bg-gradient-to-br from-blue-600 to-cyan-600 text-white pt-16 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-block px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm text-white font-semibold text-sm mb-4">
              Get in Touch
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
              Contact <span className="text-yellow-300">Us</span>
            </h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Have questions or need assistance? Our team is here to help you 24/7 with premium car rental services.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 pb-16">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="grid lg:grid-cols-2">
            {/* Left Column - Contact Info & Map */}
            <div className="p-8 md:p-12 lg:p-16 bg-gradient-to-br from-blue-50 to-white">
              <div className="text-center mb-8">
                <div className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-3">
                  Contact Information
                </div>
                <h2 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: theme.textPrimary }}>
                  How to <span style={{ color: theme.primary }}>Reach Us</span>
                </h2>
              </div>
              
              {/* Contact Details Grid */}
              <div className="space-y-6 mb-12">
                {contactInfo.map((item, index) => (
                  <div 
                    key={index}
                    className="flex items-start gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-blue-200"
                  >
                    <div className={`w-12 h-12 rounded-full ${item.color} flex items-center justify-center flex-shrink-0`}>
                      {item.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold" style={{ color: theme.textPrimary }}>{item.title}</h3>
                      <p className="mt-1" style={{ color: theme.textSecondary }}>{item.details}</p>
                      {item.href && (
                        <a 
                          href={item.href}
                          target={item.href.startsWith('http') ? '_blank' : '_self'}
                          rel="noreferrer"
                          style={{ color: theme.primary }}
                          className="inline-block mt-2 font-medium hover:underline transition-colors"
                        >
                          {item.href.startsWith('mailto') ? 'Send Email' : 
                           item.href.startsWith('tel') ? 'Call Now' : 
                           'Get Directions →'}
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Social Media Links */}
              <div>
                <h3 className="text-xl font-bold mb-6" style={{ color: theme.textPrimary }}>
                  Follow Us on Social Media
                </h3>
                <div className="flex flex-wrap gap-3">
                  {socialLinks.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center gap-2 px-4 py-3 rounded-xl ${social.color} transition-all duration-300 hover:scale-105 hover:shadow-lg`}
                    >
                      {social.icon}
                      <span className="font-medium">{social.name}</span>
                    </a>
                  ))}
                </div>
              </div>

              {/* Map Section */}
              <div className="mt-12">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold" style={{ color: theme.textPrimary }}>
                    Visit Our Office
                  </h3>
                  <a
                    href="https://maps.app.goo.gl/UWysnKHVSpLnRE937?g_st=aw"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: theme.primary }}
                    className="flex items-center gap-2 font-medium hover:underline transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                    Open in Google Maps
                  </a>
                </div>
                <div className="bg-white rounded-xl overflow-hidden border border-gray-200 shadow-lg">
                  <iframe
                    title="Office Location"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3619.950696546934!2d67.06270531500565!3d24.861450984053048!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3eb33e7a4e4c7a5b%3A0x7d1c8b0b8b0b8b0b!2sYour%20Location!5e0!3m2!1sen!2s!4v1690000000000!5m2!1sen!2s"
                    width="100%"
                    height="300"
                    style={{ border: 0 }}
                    allowFullScreen={false}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="rounded-xl"
                  />
                </div>
                <p className="text-sm text-center mt-3" style={{ color: theme.textSecondary }}>
                  Click "Open in Google Maps" for turn-by-turn navigation to our office
                </p>
              </div>
            </div>

            {/* Right Column - Contact Form */}
            <div className="p-8 md:p-12 lg:p-16">
              <div className="text-center mb-8">
                <div className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-3">
                  Send a Message
                </div>
                <h2 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: theme.textPrimary }}>
                  Get in <span style={{ color: theme.primary }}>Touch</span>
                </h2>
                <p className="text-lg" style={{ color: theme.textSecondary }}>
                  Fill out the form below and we'll get back to you as soon as possible. Your details will also be sent via WhatsApp.
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Name Field */}
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold mb-2" style={{ color: theme.textPrimary }}>
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="name"
                    {...register('name', { required: 'Name is required' })}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 hover:border-blue-300"
                    style={{ backgroundColor: theme.background }}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {errors.name.message}
                    </p>
                  )}
                </div>

                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold mb-2" style={{ color: theme.textPrimary }}>
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    {...register('email', { 
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    placeholder="Enter your email address"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 hover:border-blue-300"
                    style={{ backgroundColor: theme.background }}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Phone Field */}
                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold mb-2" style={{ color: theme.textPrimary }}>
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    {...register('phone')}
                    placeholder="Enter your phone number (optional)"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 hover:border-blue-300"
                    style={{ backgroundColor: theme.background }}
                  />
                </div>

                {/* Subject Field */}
                <div>
                  <label htmlFor="subject" className="block text-sm font-semibold mb-2" style={{ color: theme.textPrimary }}>
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="subject"
                    {...register('subject', { required: 'Subject is required' })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 hover:border-blue-300 cursor-pointer appearance-none"
                    style={{ backgroundColor: theme.background }}
                  >
                    <option value="">Select a subject</option>
                    <option value="general">General Inquiry</option>
                    <option value="booking">Booking Assistance</option>
                    <option value="support">Customer Support</option>
                    <option value="feedback">Feedback & Suggestions</option>
                    <option value="partnership">Business Partnership</option>
                  </select>
                  {errors.subject && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {errors.subject.message}
                    </p>
                  )}
                </div>

                {/* Message Field */}
                <div>
                  <label htmlFor="message" className="block text-sm font-semibold mb-2" style={{ color: theme.textPrimary }}>
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="message"
                    rows={5}
                    {...register('message', { 
                      required: 'Message is required',
                      minLength: {
                        value: 10,
                        message: 'Message must be at least 10 characters'
                      }
                    })}
                    placeholder="Tell us how we can help you..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 resize-none hover:border-blue-300"
                    style={{ backgroundColor: theme.background }}
                  />
                  {errors.message && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {errors.message.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-300 transform hover:scale-[1.02] active:scale-95 shadow-lg ${
                    loading
                      ? 'bg-gradient-to-r from-gray-400 to-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:shadow-xl hover:-translate-y-0.5'
                  }`}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-3">
                      <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Sending Message...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-3">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      Send Message
                    </span>
                  )}
                </button>

                {/* Status Message */}
                {message && (
                  <div className={`p-4 rounded-xl border ${
                    message.type === 'success' 
                      ? 'bg-green-50 border-green-200 text-green-700' 
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}>
                    <div className="flex items-center gap-3">
                      {message.type === 'success' ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      )}
                      <p className="font-medium">{message.text}</p>
                    </div>
                  </div>
                )}

                {/* Privacy Note */}
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                  <p className="text-sm text-center" style={{ color: theme.textSecondary }}>
                    By submitting this form, your message will be saved in our system and opened in WhatsApp for immediate communication.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-12 bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <div className="text-center mb-8">
            <div className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-3">
              Frequently Asked Questions
            </div>
            <h3 className="text-3xl font-bold mb-3" style={{ color: theme.textPrimary }}>
              Common <span style={{ color: theme.primary }}>Questions</span>
            </h3>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-4 border border-gray-200 rounded-xl hover:border-blue-200 transition-colors">
              <h4 className="font-semibold mb-2" style={{ color: theme.textPrimary }}>What are your business hours?</h4>
              <p className="text-sm" style={{ color: theme.textSecondary }}>We're open 24/7 for online bookings. Phone support is available from 8 AM to 11 PM daily.</p>
            </div>
            <div className="p-4 border border-gray-200 rounded-xl hover:border-blue-200 transition-colors">
              <h4 className="font-semibold mb-2" style={{ color: theme.textPrimary }}>How quickly do you respond?</h4>
              <p className="text-sm" style={{ color: theme.textSecondary }}>We typically respond within 1-2 hours during business hours and within 24 hours maximum.</p>
            </div>
            <div className="p-4 border border-gray-200 rounded-xl hover:border-blue-200 transition-colors">
              <h4 className="font-semibold mb-2" style={{ color: theme.textPrimary }}>Can I visit your office?</h4>
              <p className="text-sm" style={{ color: theme.textSecondary }}>Yes! Our office is open Monday to Sunday. Click "Get Directions" above for navigation.</p>
            </div>
            <div className="p-4 border border-gray-200 rounded-xl hover:border-blue-200 transition-colors">
              <h4 className="font-semibold mb-2" style={{ color: theme.textPrimary }}>Do you offer emergency services?</h4>
              <p className="text-sm" style={{ color: theme.textSecondary }}>Yes, we have 24/7 emergency support for existing customers. Call our hotline for immediate assistance.</p>
            </div>
          </div>
        </div>

        {/* CTA Banner matching homepage */}
        <div className="mt-12 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-3xl p-8 md:p-10 text-center text-white shadow-2xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">
            Need Immediate Assistance?
          </h2>
          <p className="text-lg mb-6 text-blue-100 max-w-2xl mx-auto">
            Call us now for instant support. Our team is ready to help you 24/7.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="tel:+923204813073" className="px-6 py-3 bg-white text-blue-600 font-bold rounded-lg hover:shadow-xl transition-all">
              Call Now: +92 320 4813073
            </a>
            <a href="https://wa.me/923204813073" target="_blank" rel="noreferrer" className="px-6 py-3 bg-transparent border-2 border-white text-white font-bold rounded-lg hover:bg-white/10 transition-all">
              WhatsApp Us
            </a>
          </div>
        </div>
      </div>

      {/* Add custom animations matching homepage */}
      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  )
}
'use client'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'

export default function BookingForm({ car }: any) {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      startDate: '',
      endDate: '',
      bookingType: 'quick',
      additionalServices: [],
      notes: ''
    }
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  const [showServiceOptions, setShowServiceOptions] = useState(false)

  const startDate = watch('startDate')
  const endDate = watch('endDate')
  const bookingType = watch('bookingType')
  const additionalServices = watch('additionalServices')

  // Calculate number of days
  const numberOfDays = useMemo(() => {
    if (!startDate || !endDate) return 0
    const s = new Date(startDate)
    const e = new Date(endDate)
    if (isNaN(s.getTime()) || isNaN(e.getTime()) || s > e) return 0
    const msPerDay = 1000 * 60 * 60 * 24
    return Math.max(1, Math.ceil((e.getTime() - s.getTime()) / msPerDay))
  }, [startDate, endDate])

  // Calculate total price with additional services
  const serviceCharges = useMemo(() => {
    const services: { [key: string]: number } = {
      driver: 50,
      insurance: 100,
      gps: 30,
      childSeat: 20
    }
    return (additionalServices || []).reduce((sum, service) => sum + (services[service] || 0), 0)
  }, [additionalServices])

  const rentalCost = (car?.pricePerDay || 0) * numberOfDays
  const total = rentalCost + serviceCharges

  // Set minimum date to today
  useEffect(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today.getTime() + 1000 * 60 * 60 * 24)
    const fmt = (d: Date) => d.toISOString().slice(0, 10)
    if (!startDate) setValue('startDate', fmt(today))
    if (!endDate) setValue('endDate', fmt(tomorrow))
  }, [])

  const onSubmit = async (data: any) => {
    if (!startDate || !endDate) {
      setMessage({ text: 'Please select dates', type: 'error' })
      return
    }

    setLoading(true)
    setMessage(null)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          vehicleId: car._id,
          customerName: data.name,
          customerEmail: data.email,
          customerPhone: data.phone,
          pickupDate: startDate,
          dropoffDate: endDate,
          numberOfDays: numberOfDays,
          bookingType: bookingType,
          additionalServices: additionalServices,
          totalPrice: total,
          notes: data.notes
        })
      })
      const json = await res.json()
      if (!res.ok) {
        setMessage({ text: json?.message || 'Failed to create booking', type: 'error' })
      } else {
        setMessage({ 
          text: 'Booking submitted successfully! Our team will contact you within 24 hours to confirm.', 
          type: 'success' 
        })
        // Clear form after success
        setTimeout(() => {
          window.location.reload()
        }, 2000)
      }
    } catch (err) {
      setMessage({ text: 'Network error. Please try again.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const theme = {
    primary: "#2563eb",
    secondary: "#3b82f6",
    accent: "#60a5fa",
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 border-2 border-blue-200 rounded-xl bg-gradient-to-br from-blue-50 to-white mt-8 shadow-lg"
    >
      <h3 className="text-2xl font-bold mb-6" style={{ color: theme.primary }}>
        📅 Book {car.make} {car.model}
      </h3>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Booking Type Selection */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Booking Type</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                {...register('bookingType')}
                type="radio"
                value="quick"
                className="w-4 h-4 cursor-pointer"
              />
              <span className="text-gray-700">
                ⚡ Quick Booking
                <p className="text-xs text-gray-500">Same day pickup available</p>
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                {...register('bookingType')}
                type="radio"
                value="advance"
                className="w-4 h-4 cursor-pointer"
              />
              <span className="text-gray-700">
                📋 Advance Booking
                <p className="text-xs text-gray-500">Plan ahead & save</p>
              </span>
            </label>
          </div>
        </div>

        {/* Personal Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
            <input
              {...register('name', { required: 'Name is required' })}
              type="text"
              placeholder="John Doe"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
            <input
              {...register('email', { required: 'Email is required' })}
              type="email"
              placeholder="john@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phone *</label>
            <input
              {...register('phone', { required: 'Phone is required' })}
              type="tel"
              placeholder="+92 300 1234567"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>}
          </div>
        </div>

        {/* Date Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Booking Dates *</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Pickup Date</label>
              <input
                {...register('startDate', { required: true })}
                type="date"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Dropoff Date</label>
              <input
                {...register('endDate', { required: true })}
                type="date"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          {numberOfDays > 0 && (
            <p className="text-sm text-blue-600 mt-2">📍 Duration: {numberOfDays} day{numberOfDays !== 1 ? 's' : ''}</p>
          )}
        </div>

        {/* Additional Services */}
        <div>
          <button
            type="button"
            onClick={() => setShowServiceOptions(!showServiceOptions)}
            className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-2"
          >
            {showServiceOptions ? '▼' : '▶'} 🎁 Add Optional Services
          </button>

          {showServiceOptions && (
            <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { id: 'driver', label: '👨‍💼 Driver', price: 50 },
                { id: 'insurance', label: '🛡️ Full Insurance', price: 100 },
                { id: 'gps', label: '📍 GPS Device', price: 30 },
                { id: 'childSeat', label: '👶 Child Seat', price: 20 }
              ].map(service => (
                <label key={service.id} className="flex items-start gap-2 p-2 border border-gray-200 rounded-lg cursor-pointer hover:bg-blue-50">
                  <input
                    type="checkbox"
                    value={service.id}
                    {...register('additionalServices')}
                    className="w-4 h-4 mt-1 cursor-pointer"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-700">{service.label}</p>
                    <p className="text-xs text-gray-500">+${service.price}</p>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes</label>
          <textarea
            {...register('notes')}
            placeholder="Any special requests or requirements?"
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Price Summary */}
        {numberOfDays > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-gradient-to-r from-blue-100 to-cyan-100 rounded-lg p-4 border border-blue-200"
          >
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-700">Rental ({numberOfDays} days × ${car?.pricePerDay || 0}):</span>
              <span className="font-semibold">${rentalCost}</span>
            </div>
            {serviceCharges > 0 && (
              <div className="flex justify-between items-center mb-2 text-sm">
                <span className="text-gray-700">Additional Services:</span>
                <span className="font-semibold">${serviceCharges}</span>
              </div>
            )}
            <div className="border-t border-blue-300 pt-2 flex justify-between items-center">
              <span className="font-bold text-gray-900">Total Amount:</span>
              <span className="text-2xl font-bold" style={{ color: theme.primary }}>${total}</span>
            </div>
            {bookingType === 'advance' && numberOfDays >= 7 && (
              <div className="mt-2 text-sm text-green-700 bg-green-50 p-2 rounded">
                ✨ Save with advance booking! 10% discount applied.
              </div>
            )}
          </motion.div>
        )}

        {/* Message */}
        {message && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`p-4 rounded-lg ${
              message.type === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {message.text}
          </motion.div>
        )}

        {/* Submit Button */}
        <motion.button
          type="submit"
          disabled={loading || numberOfDays === 0}
          whileTap={{ scale: 0.95 }}
          className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold py-3 rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? '⏳ Processing Booking...' : `✓ Confirm Booking - $${total}`}
        </motion.button>

        <p className="text-xs text-gray-500 text-center mt-3">
          By booking, you agree to our Terms & Conditions. We'll contact you within 24 hours.
        </p>
      </form>
    </motion.div>
  )
}
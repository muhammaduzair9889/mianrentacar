'use client'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'

export default function BookingForm({ car }: any) {
  const { register, handleSubmit, watch, setValue } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      startDate: '',
      endDate: ''
    }
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const startDate = watch('startDate')
  const endDate = watch('endDate')

  const total = useMemo(() => {
    if (!startDate || !endDate) return 0
    const s = new Date(startDate)
    const e = new Date(endDate)
    if (isNaN(s.getTime()) || isNaN(e.getTime()) || s > e) return 0
    const msPerDay = 1000 * 60 * 60 * 24
    const days = Math.max(1, Math.ceil((e.getTime() - s.getTime()) / msPerDay) + 1 - 1)
    return (car?.pricePerDay || 0) * days
  }, [startDate, endDate, car])

  useEffect(() => {
    // set default dates: today and tomorrow
    const today = new Date()
    const tomorrow = new Date(today.getTime() + 1000 * 60 * 60 * 24)
    const fmt = (d: Date) => d.toISOString().slice(0, 10)
    if (!startDate) setValue('startDate', fmt(today))
    if (!endDate) setValue('endDate', fmt(tomorrow))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onSubmit = async (data: any) => {
    setLoading(true)
    setMessage(null)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          vehicleId: car._id,
          ...data
        })
      })
      const json = await res.json()
      if (!res.ok) {
        setMessage(json?.message || 'Failed to create booking')
      } else {
        setMessage('Booking created successfully! Our team will contact you soon.')
      }
    } catch (err) {
      setMessage('Network error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-4 border rounded bg-white mt-6">
      <h3 className="text-lg font-medium">Book {car.make} {car.model}</h3>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 grid grid-cols-1 gap-3">
        <input {...register('name', { required: true })} placeholder="Full name" className="p-2 border rounded" />
        <input {...register('email', { required: true })} placeholder="Email" className="p-2 border rounded" />
        <input {...register('phone', { required: true })} placeholder="Phone" className="p-2 border rounded" />
        <div className="flex gap-2">
          <input {...register('startDate', { required: true })} type="date" className="p-2 border rounded w-1/2" />
          <input {...register('endDate', { required: true })} type="date" className="p-2 border rounded w-1/2" />
        </div>

        <div className="text-sm text-slate-700">Total: <span className="font-semibold">${total}</span></div>

        <button type="submit" disabled={loading} className="bg-brand-accent text-white px-4 py-2 rounded">
          {loading ? 'Booking...' : 'Confirm Booking'}
        </button>
        {message && <div className="text-sm text-slate-700 mt-2">{message}</div>}
      </form>
    </div>
  )
}
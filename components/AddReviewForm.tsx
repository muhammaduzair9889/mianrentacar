'use client'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { mutate } from 'swr'

export default function AddReviewForm({ vehicleId }: { vehicleId: string }) {
  const { register, handleSubmit, reset } = useForm()
  const [loading, setLoading] = useState(false)
  const onSubmit = async (data: any) => {
    setLoading(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ vehicleId, ...data })
      })
      const json = await res.json()
      if (res.ok) {
        reset()
        // revalidate reviews list
        mutate(`/api/reviews?vehicleId=${vehicleId}`)
      } else {
        alert(json?.message || 'Failed to submit review')
      }
    } catch (err) {
      alert('Network error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-4 p-4 border rounded bg-white">
      <h4 className="font-medium">Add a review</h4>
      <div className="mt-3 grid grid-cols-1 gap-2">
        <input {...register('name', { required: true })} placeholder="Your name" className="p-2 border rounded" />
        <select {...register('rating', { required: true })} className="p-2 border rounded">
          <option value="">Rating</option>
          <option value="5">5 - Excellent</option>
          <option value="4">4 - Very good</option>
          <option value="3">3 - Good</option>
          <option value="2">2 - Fair</option>
          <option value="1">1 - Poor</option>
        </select>
        <textarea {...register('comment')} placeholder="Comment (optional)" className="p-2 border rounded" />
        <button type="submit" disabled={loading} className="bg-brand-accent text-white px-3 py-2 rounded">{loading ? 'Submitting...' : 'Submit Review'}</button>
      </div>
    </form>
  )
}
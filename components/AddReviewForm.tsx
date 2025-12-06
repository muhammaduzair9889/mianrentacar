'use client'

import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { mutate } from 'swr'
import { Star, Send, User, MessageSquare } from 'lucide-react'

interface ReviewFormData {
  name: string
  rating: number
  comment: string
}

export default function AddReviewForm({ vehicleId }: { vehicleId: string }) {
  const { 
    register, 
    handleSubmit, 
    reset, 
    setValue,
    watch,
    formState: { errors } 
  } = useForm<ReviewFormData>({
    defaultValues: {
      name: '',
      rating: 0,
      comment: ''
    }
  })
  
  const [loading, setLoading] = useState(false)
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)
  const [hoverRating, setHoverRating] = useState(0)
  
  const ratingValue = watch('rating')
  const nameValue = watch('name')
  const commentValue = watch('comment')

  const onSubmit = async (data: ReviewFormData) => {
    setLoading(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicleId, ...data })
      })
      
      if (res.ok) {
        reset()
        setShowSuccessPopup(true)
        mutate(`/api/reviews?vehicleId=${vehicleId}`)
        setTimeout(() => setShowSuccessPopup(false), 3000)
      } else {
        const json = await res.json()
        alert(json?.message || 'Failed to submit review')
      }
    } catch (err) {
      alert('Network error')
    } finally {
      setLoading(false)
    }
  }

  const getRatingText = (rating: number) => {
    switch(rating) {
      case 5: return { text: 'Excellent', color: 'text-emerald-600' }
      case 4: return { text: 'Very Good', color: 'text-blue-600' }
      case 3: return { text: 'Good', color: 'text-amber-600' }
      case 2: return { text: 'Fair', color: 'text-orange-600' }
      case 1: return { text: 'Poor', color: 'text-red-600' }
      default: return { text: 'Select rating', color: 'text-gray-500' }
    }
  }

  const ratingText = getRatingText(ratingValue)

  return (
    <>
      {/* Success Popup */}
      {showSuccessPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in"
            onClick={() => setShowSuccessPopup(false)}
          />
          
          <div className="relative bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in fade-in slide-in-from-bottom-5">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-100 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Thank You!
              </h3>
              
              <p className="text-gray-600 mb-6 text-sm">
                Your review has been submitted successfully.
              </p>
              
              <button
                onClick={() => setShowSuccessPopup(false)}
                className="w-full py-3 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Name Field */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <User className="w-4 h-4 text-gray-500" />
            <label htmlFor="name" className="text-sm font-medium text-gray-700">
              Your Name
            </label>
          </div>
          <input
            id="name"
            {...register('name', { 
              required: 'Name is required',
              minLength: {
                value: 2,
                message: 'Name must be at least 2 characters'
              }
            })}
            placeholder="Enter your name"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
          />
          {errors.name && (
            <p className="text-red-600 text-sm">
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Star Rating Field */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <Star className="w-4 h-4 text-gray-500" />
            <label className="text-sm font-medium text-gray-700">
              Rating
            </label>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4">
            {/* Clickable Stars */}
            <div className="flex items-center justify-center gap-1 mb-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setValue('rating', star, { shouldValidate: true })}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 transition-transform hover:scale-110 active:scale-95"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= (hoverRating || ratingValue)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'fill-gray-300 text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            
            {/* Rating Display */}
            <div className="text-center">
              <div className={`text-lg font-semibold ${ratingText.color}`}>
                {ratingValue > 0 ? `${ratingValue}.0` : '0.0'}/5.0
              </div>
              <div className={`text-sm font-medium ${ratingText.color} mt-1`}>
                {ratingText.text}
              </div>
            </div>
            
            {/* Hidden input for form validation */}
            <input
              type="hidden"
              {...register('rating', { 
                required: 'Please select a rating',
                min: { value: 1, message: 'Please select a rating' }
              })}
            />
          </div>
          
          {errors.rating && (
            <p className="text-red-600 text-sm">
              {errors.rating.message}
            </p>
          )}
        </div>

        {/* Comment Field */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-gray-500" />
              <label htmlFor="comment" className="text-sm font-medium text-gray-700">
                Your Review
              </label>
            </div>
            <span className="text-xs text-gray-500">
              {commentValue?.length || 0}/300
            </span>
          </div>
          
          <textarea
            id="comment"
            {...register('comment', {
              required: 'Review is required',
              minLength: {
                value: 10,
                message: 'Review must be at least 10 characters'
              },
              maxLength: {
                value: 300,
                message: 'Review must be less than 300 characters'
              }
            })}
            rows={3}
            placeholder="Share your experience with this vehicle..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 resize-none"
          />
          
          {errors.comment && (
            <p className="text-red-600 text-sm">
              {errors.comment.message}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-6 rounded-lg font-medium text-white transition-colors flex items-center justify-center gap-2 ${
              loading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Submitting...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Submit Review
              </>
            )}
          </button>
        </div>

        {/* Simple Privacy Note */}
        <div className="text-xs text-gray-500 text-center pt-2">
          Your review will be publicly visible. We respect your privacy.
        </div>
      </form>
    </>
  )
}
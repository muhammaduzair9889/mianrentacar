'use client'

import { useForm, Controller } from 'react-hook-form'
import { useState } from 'react'
import { mutate } from 'swr'

interface ReviewFormData {
  name: string
  rating: string
  comment: string
}

export default function AddReviewForm({ vehicleId }: { vehicleId: string }) {
  const { 
    register, 
    handleSubmit, 
    reset, 
    control,
    watch,
    formState: { errors } 
  } = useForm<ReviewFormData>({
    defaultValues: {
      name: '',
      rating: '',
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
      const json = await res.json()
      
      if (res.ok) {
        reset()
        // Show success popup
        setShowSuccessPopup(true)
        // Revalidate reviews list
        mutate(`/api/reviews?vehicleId=${vehicleId}`)
        // Auto hide popup after 3 seconds
        setTimeout(() => {
          setShowSuccessPopup(false)
        }, 3000)
      } else {
        alert(json?.message || 'Failed to submit review')
      }
    } catch (err) {
      alert('Network error')
    } finally {
      setLoading(false)
    }
  }

  const ratingOptions = [
    { value: "5", label: "Excellent", emoji: "😊", color: "text-emerald-500" },
    { value: "4", label: "Very Good", emoji: "🙂", color: "text-blue-500" },
    { value: "3", label: "Good", emoji: "😐", color: "text-cyan-500" },
    { value: "2", label: "Fair", emoji: "😕", color: "text-amber-500" },
    { value: "1", label: "Poor", emoji: "😞", color: "text-red-500" }
  ]

  const getRatingLabel = (rating: string) => {
    const option = ratingOptions.find(opt => opt.value === rating)
    return option ? option.label : 'Select a rating'
  }

  return (
    <>
      {/* Success Popup */}
      {showSuccessPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop with blur */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in"
            onClick={() => setShowSuccessPopup(false)}
          />
          
          {/* Popup Card with slide-up animation */}
          <div className="relative bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-2xl p-8 max-w-md w-full border border-blue-100 transform transition-all duration-300 animate-in fade-in slide-in-from-bottom-5">
            <div className="text-center">
              {/* Success Icon with gradient */}
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-emerald-400 via-cyan-500 to-blue-600 flex items-center justify-center shadow-lg">
                <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              
              {/* Success Title */}
              <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-3">
                Review Submitted Successfully!
              </h3>
              
              {/* Success Message */}
              <p className="text-gray-600 mb-8 leading-relaxed">
                Thank you for sharing your valuable feedback. Your review helps us improve and assists other customers in making informed decisions.
              </p>
              
              {/* Continue Button */}
              <button
                onClick={() => setShowSuccessPopup(false)}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:scale-[1.02] active:scale-95 shadow-lg"
              >
                <span className="flex items-center justify-center gap-3">
                  Continue Exploring
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </button>
              
              {/* Auto-close notice */}
              <p className="text-xs text-gray-400 mt-4 pt-4 border-t border-gray-100">
                This message will auto-close in a few seconds
              </p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Form Header */}
        <div className="text-center pb-2">
          <h4 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
            Share Your Experience
          </h4>
          <p className="text-gray-600 mt-2 text-sm">
            Your honest feedback helps improve our service for everyone
          </p>
        </div>

        {/* Name Field */}
        <div className="space-y-2">
          <label htmlFor="name" className="block text-sm font-semibold text-gray-700">
            Your Name <span className="text-red-500">*</span>
          </label>
          <div className="relative group">
            <input
              id="name"
              {...register('name', { 
                required: 'Name is required',
                minLength: {
                  value: 2,
                  message: 'Name must be at least 2 characters'
                }
              })}
              placeholder="Enter your full name"
              className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 hover:border-blue-300 bg-white/50 group-hover:shadow-sm"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            {nameValue && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
            )}
          </div>
          {errors.name && (
            <p className="text-red-500 text-sm flex items-center gap-1 animate-in fade-in">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Rating Field - Enhanced */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-gray-700">
            Rating <span className="text-red-500">*</span>
          </label>
          
          {/* Star Rating Display */}
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 mb-4">
            <div className="flex items-center justify-center gap-2 mb-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => {
                    const event = { target: { value: star.toString() } }
                    register('rating').onChange(event)
                  }}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className={`text-4xl transition-all duration-200 transform hover:scale-110 active:scale-95 ${
                    star <= (hoverRating || parseInt(ratingValue || '0'))
                      ? 'text-yellow-400 drop-shadow-lg'
                      : 'text-gray-300'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
            <div className="text-center">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-white rounded-full shadow-sm">
                <span className="text-xl font-bold text-gray-800">
                  {ratingValue ? parseInt(ratingValue) : 0}/5
                </span>
                <span className="text-gray-600 font-medium">
                  {getRatingLabel(ratingValue)}
                </span>
              </div>
            </div>
          </div>

          {/* Rating Select Dropdown - Enhanced */}
          <div className="relative group">
            <select
              {...register('rating', { required: 'Please select a rating' })}
              className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 appearance-none hover:border-blue-300 bg-white/50 cursor-pointer group-hover:shadow-sm"
            >
              <option value="">Select your rating</option>
              {ratingOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.emoji} {option.label}
                </option>
              ))}
            </select>
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
          {errors.rating && (
            <p className="text-red-500 text-sm flex items-center gap-1 animate-in fade-in">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {errors.rating.message}
            </p>
          )}
        </div>

        {/* Comment Field */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="comment" className="block text-sm font-semibold text-gray-700">
              Your Review
            </label>
            <span className="text-xs text-gray-500">
              {commentValue?.length || 0}/500 characters
            </span>
          </div>
          <div className="relative group">
            <textarea
              id="comment"
              {...register('comment', {
                maxLength: {
                  value: 500,
                  message: 'Review must be less than 500 characters'
                }
              })}
              rows={4}
              placeholder="Share your detailed experience... (What did you like? What could be improved?)"
              className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 resize-none hover:border-blue-300 bg-white/50 group-hover:shadow-sm"
            />
            <div className="absolute left-4 top-4 text-gray-400 group-focus-within:text-blue-500 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
            </div>
          </div>
          {errors.comment && (
            <p className="text-red-500 text-sm flex items-center gap-1 animate-in fade-in">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {errors.comment.message}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-300 transform hover:scale-[1.02] active:scale-95 shadow-lg ${
              loading
                ? 'bg-gradient-to-r from-gray-400 to-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-600 hover:shadow-xl hover:-translate-y-0.5'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-3">
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Submitting Your Review...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-3">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Submit Review
              </span>
            )}
          </button>
        </div>

        {/* Privacy Note */}
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-100">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-gray-600 leading-relaxed">
                <strong className="font-semibold text-gray-700">Privacy Notice:</strong> Your name and review will be publicly visible. We respect your privacy and never share your personal contact information. By submitting, you agree to our review guidelines.
              </p>
            </div>
          </div>
        </div>
      </form>
    </>
  )
}
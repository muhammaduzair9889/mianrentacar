// components/ImageGallery.tsx
'use client'

import { useState, useCallback, useEffect } from 'react'

interface ImageGalleryProps {
  images: {
    url: string
    alt: string
    isPrimary?: boolean
  }[]
}

export default function ImageGallery({ images }: ImageGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)
  const [isSwiping, setIsSwiping] = useState(false)
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true)

  // Minimum swipe distance (in pixels)
  const minSwipeDistance = 50

  const goToNext = useCallback(() => {
    setCurrentIndex((prevIndex) => 
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    )
  }, [images.length])

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    )
  }, [images.length])

  const goToImage = (index: number) => {
    setCurrentIndex(index)
  }

  // Handle touch events for swiping
  const onTouchStart = (e: React.TouchEvent) => {
    setIsSwiping(true)
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
    // Pause auto scroll when user interacts
    setAutoScrollEnabled(false)
  }

  const onTouchMove = (e: React.TouchEvent) => {
    if (!isSwiping) return
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) {
      setIsSwiping(false)
      return
    }
    
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > minSwipeDistance
    const isRightSwipe = distance < -minSwipeDistance

    if (isLeftSwipe) {
      goToNext()
    }
    
    if (isRightSwipe) {
      goToPrevious()
    }

    setIsSwiping(false)
    setTouchStart(null)
    setTouchEnd(null)
    // Resume auto scroll after 5 seconds
    setTimeout(() => setAutoScrollEnabled(true), 5000)
  }

  // Auto-advance slides
  useEffect(() => {
    if (images.length <= 1 || !autoScrollEnabled) return
    
    const interval = setInterval(() => {
      goToNext()
    }, 4000) // Change image every 4 seconds

    return () => clearInterval(interval)
  }, [currentIndex, images.length, goToNext, autoScrollEnabled])

  // Pause auto scroll on hover
  const handleMouseEnter = () => {
    setAutoScrollEnabled(false)
  }

  const handleMouseLeave = () => {
    setTimeout(() => setAutoScrollEnabled(true), 1000)
  }

  if (!images || images.length === 0) {
    return (
      <div className="relative h-64 sm:h-80 md:h-96 w-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center rounded-t-2xl">
        <div className="text-center">
          <div className="text-gray-400 mb-2">🚗</div>
          <div className="text-gray-400 text-sm">No images available</div>
        </div>
      </div>
    )
  }

  return (
    <div 
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Main Image Container with Swipe Area */}
      <div 
        className="relative h-64 sm:h-80 md:h-96 w-full overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Main Image with smooth transition */}
        <img
          src={images[currentIndex].url}
          alt={images[currentIndex].alt}
          className={`w-full h-full object-cover transition-all duration-500 ${
            isSwiping ? 'scale-105' : 'scale-100'
          }`}
          draggable="false"
        />

        {/* Image Counter */}
        <div className="absolute top-4 left-4 px-3 py-1.5 bg-black/60 text-white text-sm rounded-full backdrop-blur-sm flex items-center gap-2 z-10">
          <span className="font-medium">{currentIndex + 1}</span>
          <span className="text-gray-300">/</span>
          <span className="text-gray-300">{images.length}</span>
        </div>

        {/* Swipe Instructions (Mobile) */}
        {images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/60 text-white text-xs rounded-full backdrop-blur-sm md:hidden">
            <div className="flex items-center gap-1">
              <span className="font-medium">Swipe to view</span>
            </div>
          </div>
        )}

        {/* Price Tag - Only show on primary image */}
        {images[currentIndex]?.isPrimary && (
          <div className="absolute bottom-4 right-4 hidden md:block px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg shadow-lg">
            <div className="text-xl font-bold">PKR 6,500</div>
            <div className="text-xs opacity-90">per day</div>
          </div>
        )}

        {/* Navigation Dots - Positioned at bottom center */}
        {images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 md:bottom-6">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => goToImage(index)}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 ${
                  index === currentIndex 
                    ? 'bg-white scale-125' 
                    : 'bg-white/50 hover:bg-white/80'
                }`}
                aria-label={`Go to image ${index + 1}`}
              />
            ))}
          </div>
        )}

        {/* Auto Scroll Indicator */}
        {images.length > 1 && autoScrollEnabled && (
          <div className="absolute top-4 right-4 hidden md:flex items-center gap-1 px-2 py-1 bg-black/40 text-white text-xs rounded-full backdrop-blur-sm">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs">Auto</span>
          </div>
        )}
      </div>

      {/* Single Image Indicator */}
      {images.length === 1 && (
        <div className="p-2 bg-gray-50 border-t border-gray-100">
          <div className="flex items-center justify-center text-xs text-gray-500">
            <span>1 image available</span>
          </div>
        </div>
      )}
    </div>
  )
}
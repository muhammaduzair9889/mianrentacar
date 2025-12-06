'use client'
import React from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

interface CarDetailsModalProps {
  car: {
    _id: string
    make: string
    model: string
    year: number
    type: string
    transmission: string
    fuelType: string
    seats: number
    pricePerDay: number
    mileage?: number
    engine?: string
    color?: string
    features?: string[]
    description?: string
    imageUrl?: string
    available: boolean
  }
  isOpen: boolean
  onClose: () => void
}

export default function CarDetailsModal({ car, isOpen, onClose }: CarDetailsModalProps) {
  if (!isOpen) return null

  const fullName = `${car.make} ${car.model}`
  const image = car.imageUrl || '/placeholder-car.jpg'

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.3, type: "spring", damping: 25 }}
        className="relative bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center hover:bg-white shadow-lg z-10 transition-all hover:scale-110"
        >
          <span className="text-xl text-gray-700">✕</span>
        </button>

        <div className="flex flex-col lg:flex-row">
          {/* Left Side - Image */}
          <div className="lg:w-2/5 relative">
            <img
              src={image}
              alt={fullName}
              className="w-full h-64 lg:h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
            
            {/* Price Badge on Image */}
            <div className="absolute bottom-6 left-6 bg-white/95 backdrop-blur-sm px-6 py-3 rounded-2xl shadow-xl">
              <div className="text-2xl font-bold text-blue-600">PKR {car.pricePerDay.toLocaleString()}</div>
              <div className="text-sm text-gray-500 font-medium">per day</div>
            </div>
          </div>

          {/* Right Side - Details */}
          <div className="lg:w-3/5 p-8 overflow-y-auto max-h-[70vh] lg:max-h-[90vh]">
            {/* Header */}
            <div className="mb-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="text-3xl font-bold text-gray-800">{fullName}</h2>
                  <p className="text-lg text-gray-600 mt-1">{car.year} • {car.type}</p>
                </div>
                {car.color && (
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-6 h-6 rounded-full border border-gray-300 shadow"
                      style={{ backgroundColor: car.color.toLowerCase() }}
                    />
                    <span className="text-sm text-gray-600">{car.color}</span>
                  </div>
                )}
              </div>
              
              {/* Availability Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-full">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="font-medium">Available for Rent</span>
              </div>
            </div>

            {/* Key Specifications Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-2xl border border-blue-100">
                <div className="text-gray-500 text-sm mb-1">Engine</div>
                <div className="font-semibold text-gray-800">{car.engine || `${car.fuelType} Engine`}</div>
              </div>
              
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-2xl border border-blue-100">
                <div className="text-gray-500 text-sm mb-1">Transmission</div>
                <div className="font-semibold text-gray-800">{car.transmission}</div>
              </div>
              
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-2xl border border-blue-100">
                <div className="text-gray-500 text-sm mb-1">Fuel Type</div>
                <div className="font-semibold text-gray-800">{car.fuelType}</div>
              </div>
              
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-2xl border border-blue-100">
                <div className="text-gray-500 text-sm mb-1">Seating Capacity</div>
                <div className="font-semibold text-gray-800">{car.seats} Persons</div>
              </div>
            </div>

            {/* Additional Details */}
            <div className="space-y-6 mb-8">
              {car.mileage && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Mileage & Performance</h3>
                  <div className="bg-gray-50 p-4 rounded-2xl">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Current Mileage</span>
                      <span className="font-semibold text-gray-800">{car.mileage.toLocaleString()} km</span>
                    </div>
                  </div>
                </div>
              )}
              
              {car.description && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Description</h3>
                  <p className="text-gray-600 leading-relaxed">{car.description}</p>
                </div>
              )}
              
              {car.features && car.features.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Key Features</h3>
                  <div className="flex flex-wrap gap-2">
                    {car.features.map((feature, index) => (
                      <span
                        key={index}
                        className="px-4 py-2 bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700 rounded-xl font-medium"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-6 border-t border-gray-100">
              <Link
                href={`/booking?carId=${car._id}`}
                className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-4 rounded-xl font-semibold text-center hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-lg"
                onClick={onClose}
              >
                Book Now
              </Link>
              <button
                onClick={onClose}
                className="flex-1 border-2 border-gray-300 text-gray-700 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-200 text-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'

interface CarCardProps {
  id?: string
  title: string
  price: number
  image?: string
  shortDescription?: string
  tags?: string[]
  year?: number
  mileage?: number
  fuelType?: string
  transmission?: string
  seats?: number
  type?: string
  engine?: string
  color?: string
  onViewDetails?: () => void
}

export default function CarCard({
  id,
  title,
  price,
  image,
  shortDescription,
  tags,
  year,
  mileage,
  fuelType,
  transmission,
  seats,
  type,
  engine,
  color,
  onViewDetails
}: CarCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col"
    >
      {/* Car Image with Overlay */}
      <div className="relative h-48 w-full overflow-hidden">
        <img
          src={image || '/placeholder-car.jpg'}
          alt={title}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
        
        {/* Price Badge */}
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-4 py-2 rounded-xl shadow-lg">
          <div className="text-lg font-bold text-blue-600">PKR {price.toLocaleString()}</div>
          <div className="text-xs text-gray-500 font-medium">per day</div>
        </div>
        
        {/* Year Badge */}
        {year && (
          <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg text-sm font-semibold">
            {year}
          </div>
        )}
        
        {/* Car Type Badge */}
        {type && (
          <div className="absolute bottom-3 left-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium">
            {type}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        {/* Title and Color */}
        <div className="mb-3">
          <div className="flex items-start justify-between">
            <h3 className="font-bold text-xl text-gray-800 leading-tight pr-2">
              {title}
            </h3>
            {color && (
              <div className="flex items-center gap-1.5 shrink-0">
                <div 
                  className="w-4 h-4 rounded-full border border-gray-300 shadow-sm"
                  style={{ backgroundColor: color.toLowerCase() }}
                />
                <span className="text-xs text-gray-500 hidden sm:block">{color}</span>
              </div>
            )}
          </div>
          
          {/* Engine Info */}
          {engine && (
            <div className="mt-1">
              <p className="text-sm text-blue-600 font-medium">{engine}</p>
            </div>
          )}
        </div>

        {/* Specifications Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {/* Fuel Type */}
          {fuelType && (
            <div className="bg-gray-50 p-3 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-gray-500">⛽</span>
                <div>
                  <div className="text-xs text-gray-500">Fuel</div>
                  <div className="text-sm font-semibold text-gray-800">{fuelType}</div>
                </div>
              </div>
            </div>
          )}
          
          {/* Transmission */}
          {transmission && (
            <div className="bg-gray-50 p-3 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-gray-500">⚙️</span>
                <div>
                  <div className="text-xs text-gray-500">Gear</div>
                  <div className="text-sm font-semibold text-gray-800">{transmission}</div>
                </div>
              </div>
            </div>
          )}
          
          {/* Seats */}
          {seats && (
            <div className="bg-gray-50 p-3 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-gray-500">👥</span>
                <div>
                  <div className="text-xs text-gray-500">Seats</div>
                  <div className="text-sm font-semibold text-gray-800">{seats}</div>
                </div>
              </div>
            </div>
          )}
          
          {/* Mileage */}
          {mileage && (
            <div className="bg-gray-50 p-3 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-gray-500">📊</span>
                <div>
                  <div className="text-xs text-gray-500">Mileage</div>
                  <div className="text-sm font-semibold text-gray-800">{mileage.toLocaleString()} km</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Description */}
        {shortDescription && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {shortDescription}
          </p>
        )}

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {tags.map((t) => (
              <span
                key={t}
                className="text-xs px-3 py-1.5 bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 rounded-lg border border-blue-100 font-medium"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-auto pt-4 border-t border-gray-100">
          <div className="flex gap-3">
            <button
              onClick={onViewDetails}
              className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
            >
              Quick View
            </button>
            <Link
              href={id ? `/vehicles/${id}` : "/vehicles"}
              className="flex-1 border-2 border-blue-600 text-blue-600 py-3 rounded-xl font-semibold text-center hover:bg-blue-50 transition-all duration-200"
            >
              Details
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
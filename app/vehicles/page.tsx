'use client'
import { useEffect, useMemo, useState } from 'react'
import useSWR from 'swr'
import { motion } from 'framer-motion'
import CarCard from '../../components/CarCard'
import InquiryForm from '../../components/InquiryForm'
import { useCity } from '../../components/CityProvider'

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function VehiclesPage() {
  const { selectedCity, cities, setSelectedCity } = useCity()
  const [page, setPage] = useState(1)
  const [pageSize] = useState(9)
  const [sort, setSort] = useState('')
  const [fuelType, setFuelType] = useState('')
  const [transmission, setTransmission] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [cityFilter, setCityFilter] = useState('')
  const [locations, setLocations] = useState<any[]>([])

  const theme = {
    primary: "#2563eb",
    secondary: "#3b82f6",
    accent: "#60a5fa",
    background: "#f8fafc",
    border: "#dbeafe",
    textPrimary: "#1e293b",
    textSecondary: "#64748b",
  }

  // Set city filter from selected city
  useEffect(() => {
    if (selectedCity) {
      setCityFilter(selectedCity.city || selectedCity.name || '')
    } else {
      // All cities selected
      setCityFilter('')
    }
  }, [selectedCity])

  // tag options
  const tagOptions = ['AC', 'Automatic', '5 Seats', '7 Seats', 'Low Mileage', 'Premium', 'SUV', 'Economy']

  const query = useMemo(() => {
    const params = new URLSearchParams()
    params.set('page', String(page))
    params.set('pageSize', String(pageSize))
    if (sort) params.set('sort', sort)
    if (fuelType) params.set('fuelType', fuelType)
    if (transmission) params.set('transmission', transmission)
    if (tags.length) params.set('tags', tags.join(','))
    if (cityFilter) params.set('cityName', cityFilter)
    return `/api/vehicles?${params.toString()}`
  }, [page, pageSize, sort, fuelType, transmission, tags, cityFilter])

  const { data, isLoading, error, mutate } = useSWR(query, fetcher)

  useEffect(() => {
    fetch('/api/locations')
      .then(res => res.json())
      .then(json => setLocations(json.data || []))
      .catch(() => setLocations([]))
  }, [])

  const vehicles = data?.data || []
  const total = data?.total || 0
  const totalPages = Math.ceil(total / pageSize)

  const toggleTag = (t: string) => {
    setTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const clearFilters = () => {
    setSort('')
    setFuelType('')
    setTransmission('')
    setTags([])
    setCityFilter('')
    setPage(1)
    mutate()
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - REDUCED GAP */}
      <div className="relative bg-gradient-to-br from-blue-50 via-white to-white py-6 md:py-8"> {/* Changed from py-10 md:py-16 */}
        <div className="absolute inset-0 bg-white/50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-2" //{/* Reduced mb-4 to mb-2 */}
            >
              Explore Our Fleet
            </motion.div>
            
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-3xl md:text-4xl lg:text-5xl font-bold mb-2" //{/* Changed text size and reduced mb-4 to mb-2 */}
              style={{ color: theme.textPrimary }}
            >
              Our Vehicle <span style={{ color: theme.primary }}>Collection</span>
            </motion.h1>
            
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-lg text-gray-600 max-w-3xl mx-auto" //{/* Changed from text-xl to text-lg */}
            >
              Discover the perfect vehicle for your journey. From economy cars to luxury SUVs, 
              we have options for every need and budget.
            </motion.p>
          </div>
        </div>
      </div>

      {/* Main Content - REDUCED TOP PADDING */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4"> {/* Changed from py-8 to py-4 */}
        {/* Filter Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6" //{/* Reduced from mb-8 to mb-6 */}
        >
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              {/* Filters Row */}
              <div className="flex-1">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Sort Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <span className="flex items-center gap-1">
                        <span className="text-lg">↕️</span>
                        Sort By
                      </span>
                    </label>
                    <div className="relative">
                      <select 
                        value={sort} 
                        onChange={(e) => setSort(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all bg-white appearance-none"
                      >
                        <option value="">Newest First</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                        <option value="year_desc">Year: Newest</option>
                        <option value="year_asc">Year: Oldest</option>
                      </select>
                      <div className="absolute right-3 top-3 text-gray-400 pointer-events-none">
                        ▼
                      </div>
                    </div>
                  </div>

                  {/* Fuel Type Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <span className="flex items-center gap-1">
                        <span className="text-lg">⛽</span>
                        Fuel Type
                      </span>
                    </label>
                    <div className="relative">
                      <select 
                        value={fuelType} 
                        onChange={(e) => setFuelType(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all bg-white appearance-none"
                      >
                        <option value="">All Fuel Types</option>
                        <option value="Petrol">Petrol</option>
                        <option value="Diesel">Diesel</option>
                        <option value="Hybrid">Hybrid</option>
                        <option value="Electric">Electric</option>
                      </select>
                      <div className="absolute right-3 top-3 text-gray-400 pointer-events-none">
                        ▼
                      </div>
                    </div>
                  </div>

                  {/* Transmission Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <span className="flex items-center gap-1">
                        <span className="text-lg">⚙️</span>
                        Transmission
                      </span>
                    </label>
                    <div className="relative">
                      <select 
                        value={transmission} 
                        onChange={(e) => setTransmission(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all bg-white appearance-none"
                      >
                        <option value="">All Transmissions</option>
                        <option value="Automatic">Automatic</option>
                        <option value="Manual">Manual</option>
                      </select>
                      <div className="absolute right-3 top-3 text-gray-400 pointer-events-none">
                        ▼
                      </div>
                    </div>
                  </div>

                  {/* City Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <span className="flex items-center gap-1">
                        <span className="text-lg">📍</span>
                        City / Branch
                      </span>
                    </label>
                    <div className="relative">
                      <select 
                        value={cityFilter} 
                        onChange={(e) => { setCityFilter(e.target.value); setSelectedCity(e.target.value) }}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all bg-white appearance-none"
                      >
                        <option value="">All Cities</option>
                        {locations.map((loc: any) => (
                          <option key={loc._id} value={loc.city || loc.name}>{loc.city || loc.name}</option>
                        ))}
                      </select>
                      <div className="absolute right-3 top-3 text-gray-400 pointer-events-none">
                        ▼
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tags Filter */}
                <div className="mt-4"> {/* Reduced from mt-6 to mt-4 */}
                  <label className="block text-sm font-medium text-gray-700 mb-2"> {/* Reduced from mb-3 to mb-2 */}
                    <span className="flex items-center gap-1">
                      <span className="text-lg">🏷️</span>
                      Features
                    </span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {tagOptions.map(tag => (
                      <motion.button
                        key={tag}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleTag(tag)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                          tags.includes(tag)
                            ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {tag}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Results & Reset */}
              <div className="lg:w-64">
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-5">
                  <div className="text-center">
                    <div className="text-3xl font-bold mb-1" style={{ color: theme.primary }}>
                      {total}
                    </div>
                    <div className="text-gray-600 text-sm mb-4">
                      Vehicle{total !== 1 ? 's' : ''} Available
                    </div>
                    
                    {(sort || fuelType || transmission || tags.length > 0) && (
                      <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        onClick={clearFilters}
                        className="w-full px-4 py-2.5 bg-white border-2 border-blue-600 text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition-all flex items-center justify-center gap-2"
                      >
                        <span>🔄</span>
                        Clear All Filters
                      </motion.button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Loading State */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden animate-pulse">
                <div className="h-48 bg-gray-200"></div>
                <div className="p-6">
                  <div className="h-6 bg-gray-200 rounded mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3 mb-4"></div>
                  <div className="flex justify-between items-center">
                    <div className="h-8 bg-gray-200 rounded w-24"></div>
                    <div className="h-10 bg-gray-200 rounded w-28"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="text-5xl mb-4">😔</div>
            <div className="text-red-500 font-medium mb-2">
              Failed to load vehicles
            </div>
            <p className="text-gray-600 mb-6">
              Please try refreshing the page or contact support if the problem persists.
            </p>
            <button
              onClick={() => mutate()}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all"
            >
              Try Again
            </button>
          </motion.div>
        ) : vehicles.length > 0 ? (
          <>
            {/* Vehicles Grid */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8" //{/* Reduced from mb-10 to mb-8 */}
            >
              {vehicles.map((car: any, index: number) => (
                <motion.div
                  key={car._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                >
                  <CarCard
                    id={car._id}
                    title={`${car.make} ${car.model}`}
                    price={car.pricePerDay}
                    image={car.imageUrl || `/placeholder-car.jpg`}
                    shortDescription={car.shortDescription}
                    tags={car.tags}
                    year={car.year}
                    mileage={car.mileage}
                    fuelType={car.fuelType}
                    transmission={car.transmission}
                    seats={car.seats}
                  />
                </motion.div>
              ))}
            </motion.div>

            {/* Pagination */}
            {totalPages > 1 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4" //{/* Reduced from mt-8 to mt-6 */}
              >
                <div className="text-sm text-gray-600">
                  Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, total)} of {total} vehicles
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    className={`px-4 py-2 border rounded-lg transition-colors flex items-center gap-1 ${
                      page === 1
                        ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    ← Previous
                  </button>
                  
                  <div className="flex items-center gap-1">
                    {/* Show first page */}
                    {page > 2 && (
                      <button
                        onClick={() => handlePageChange(1)}
                        className="px-3 py-1 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
                      >
                        1
                      </button>
                    )}
                    
                    {/* Show ellipsis if needed */}
                    {page > 3 && <span className="text-gray-400">...</span>}
                    
                    {/* Show pages around current page */}
                    {[
                      page - 1,
                      page,
                      page + 1
                    ]
                      .filter(p => p >= 1 && p <= totalPages)
                      .map(p => (
                        <button
                          key={p}
                          onClick={() => handlePageChange(p)}
                          className={`px-3 py-1 border rounded transition-colors ${
                            page === p
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    
                    {/* Show ellipsis if needed */}
                    {page < totalPages - 2 && <span className="text-gray-400">...</span>}
                    
                    {/* Show last page */}
                    {page < totalPages - 1 && (
                      <button
                        onClick={() => handlePageChange(totalPages)}
                        className="px-3 py-1 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
                      >
                        {totalPages}
                      </button>
                    )}
                  </div>
                  
                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}
                    className={`px-4 py-2 border rounded-lg transition-colors flex items-center gap-1 ${
                      page === totalPages
                        ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Next →
                  </button>
                </div>
              </motion.div>
            )}
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12 bg-white rounded-2xl shadow-lg border border-gray-100" //{/* Reduced from py-16 to py-12 */}
          >
            <div className="text-5xl mb-4">🚗</div>
            <h3 className="text-2xl font-bold mb-3" style={{ color: theme.textPrimary }}>
              No Vehicles Found
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              We couldn't find any vehicles matching your filters. Try adjusting your search criteria.
            </p>
            <button
              onClick={clearFilters}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all"
            >
              Show All Vehicles
            </button>
          </motion.div>
        )}

        {/* Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-12 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl p-6" //{/* Reduced from mt-16 to mt-12 and p-8 to p-6 */}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Well-Maintained', description: 'Regular servicing', symbol: '🔧' },
              { label: 'Full Insurance', description: 'Comprehensive coverage', symbol: '🛡️' },
              { label: '24/7 Support', description: 'Always here to help', symbol: '📞' },
              { label: 'Best Prices', description: 'Price match guarantee', symbol: '💰' },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="text-3xl mb-3">{stat.symbol}</div>
                <div className="font-semibold text-gray-800">{stat.label}</div>
                <div className="text-sm text-gray-600 mt-1">{stat.description}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
import { useForm } from 'react-hook-form'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

export default function CarForm({ car = {}, onSaved, onUpdated, onCancel }: any) {
  const { register, handleSubmit, setValue, watch, formState: { errors, isDirty } } = useForm({ 
    defaultValues: car,
    mode: 'onChange'
  })
  const [uploading, setUploading] = useState(false)
  const [imageUrl, setImageUrl] = useState(car.imageUrl || '')
  const [featureInput, setFeatureInput] = useState('')
  const [activeTab, setActiveTab] = useState('basic')
  const features = watch('features') || []
  const [saving, setSaving] = useState(false)

  // Colors matching our theme
  const theme = {
    primary: "#2563eb",
    secondary: "#3b82f6",
    accent: "#60a5fa",
    background: "#f8fafc",
    border: "#dbeafe",
    textPrimary: "#1e293b",
    textSecondary: "#64748b",
  }

  useEffect(() => {
    setValue('imageUrl', imageUrl)
  }, [imageUrl, setValue])

  // ensure features field exists
  useEffect(() => {
    if (!Array.isArray(car.features) && !watch('features')) setValue('features', car.features || [])
  }, [car.features, setValue, watch])

  const addFeature = () => {
    const v = (featureInput || '').trim()
    if (!v) return
    const next = Array.isArray(features) ? [...features, v] : [v]
    setValue('features', next)
    setFeatureInput('')
  }

  const removeFeature = (idx: number) => {
    const next = (features || []).slice()
    next.splice(idx, 1)
    setValue('features', next)
  }

  const handleFile = async (file: File | null) => {
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/upload/cloudinary', { method: 'POST', body: fd })
      const json = await res.json()
      if (res.ok && json.success && json.data?.secure_url) {
        setImageUrl(json.data.secure_url)
        setValue('imageUrl', json.data.secure_url)
      } else {
        const errorMsg = json?.message || 'Upload failed'
        alert(errorMsg)
      }
    } catch (err: any) {
      alert(`Upload error: ${err.message}`)
    } finally {
      setUploading(false)
    }
  }

  const onSubmit = async (data: any) => {
    // align pricePerDay and rentPerDay
    if (!data.rentPerDay && data.pricePerDay) data.rentPerDay = data.pricePerDay
    if (!data.pricePerDay && data.rentPerDay) data.pricePerDay = data.rentPerDay
    const payload = { ...data, imageUrl }
    
    setSaving(true)
    try {
      const url = car && car._id ? `/api/admin/cars/${car._id}` : '/api/admin/cars'
      const method = car && car._id ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const json = await res.json()
      if (res.ok && json.success) {
        if (car._id) {
          onUpdated && onUpdated()
        } else {
          onSaved && onSaved()
        }
      } else {
        const errorMsg = json?.message || 'Save failed'
        alert(errorMsg)
      }
    } catch (err: any) {
      alert(`Save error: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const tabs = [
    { id: 'basic', label: 'Basic Info', icon: '📝' },
    { id: 'pricing', label: 'Pricing', icon: '💰' },
    { id: 'specs', label: 'Specifications', icon: '⚙️' },
    { id: 'contact', label: 'Contact', icon: '📞' },
    { id: 'features', label: 'Features', icon: '✨' },
    { id: 'media', label: 'Media', icon: '🖼️' }
  ]

  const transmissionOptions = ['Automatic', 'Manual', 'Semi-Automatic']
  const fuelTypeOptions = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG']
  const acOptions = ['Yes', 'No']

  return (
    <div className="bg-white rounded-2xl shadow-xl border overflow-hidden" style={{ borderColor: theme.border }}>
      {/* Form Header */}
      <div className="p-6 border-b bg-gradient-to-r from-blue-50 to-cyan-50" style={{ borderColor: theme.border }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold" style={{ color: theme.textPrimary }}>
              {car._id ? 'Edit Vehicle' : 'Add New Vehicle'}
            </h2>
            <p className="text-sm mt-1 flex items-center gap-2" style={{ color: theme.textSecondary }}>
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              {car._id ? 'Edit existing vehicle details' : 'Fill in the vehicle details below'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isDirty ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></span>
              <span className="text-xs px-3 py-1 rounded-full font-medium"
                style={{ 
                  backgroundColor: isDirty ? '#fef3c7' : theme.primary + '15',
                  color: isDirty ? '#92400e' : theme.primary 
                }}>
                {isDirty ? 'Unsaved Changes' : car._id ? 'Editing Mode' : 'Creation Mode'}
              </span>
            </div>
            <div className="text-xs px-3 py-1 rounded-full font-medium"
              style={{ 
                backgroundColor: theme.background,
                color: theme.textSecondary,
                border: `1px solid ${theme.border}`
              }}>
              Tab {tabs.findIndex(t => t.id === activeTab) + 1} of {tabs.length}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b" style={{ borderColor: theme.border }}>
        <div className="flex overflow-x-auto">
          {tabs.map((tab, index) => (
            <motion.button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 font-medium text-sm whitespace-nowrap transition-all relative flex-shrink-0 ${
                activeTab === tab.id
                  ? 'border-b-2 text-blue-600'
                  : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
              }`}
              style={{ 
                borderBottomColor: activeTab === tab.id ? theme.primary : 'transparent',
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span>{tab.icon}</span>
              {tab.label}
              {activeTab === tab.id && (
                <motion.div 
                  className="absolute -bottom-0.5 left-0 right-0 h-0.5"
                  style={{ backgroundColor: theme.primary }}
                  layoutId="activeTab"
                />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit(onSubmit)} className="p-6">
        <div className="space-y-8">
          {/* Basic Info Tab */}
          {activeTab === 'basic' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: theme.textPrimary }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: theme.primary + '15' }}>
                    📝
                  </div>
                  Basic Information
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Display Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      {...register('name', { required: 'Display name is required' })}
                      placeholder="e.g., Luxury Sedan 2024"
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: errors.name ? '#ef4444' : theme.border
                      }}
                    />
                    {errors.name && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <span>⚠️</span> {(errors.name.message as string)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Make (Brand) <span className="text-red-500">*</span>
                    </label>
                    <input
                      {...register('make', { required: 'Make is required' })}
                      placeholder="e.g., Toyota, Honda"
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: errors.make ? '#ef4444' : theme.border
                      }}
                    />
                    {errors.make && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <span>⚠️</span> {(errors.make.message as string)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Model <span className="text-red-500">*</span>
                    </label>
                    <input
                      {...register('model', { required: 'Model is required' })}
                      placeholder="e.g., Camry, Civic"
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: errors.model ? '#ef4444' : theme.border
                      }}
                    />
                    {errors.model && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <span>⚠️</span> {(errors.model.message as string)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Year <span className="text-red-500">*</span>
                    </label>
                    <input
                      {...register('year', { 
                        required: 'Year is required',
                        min: { value: 1900, message: 'Year must be after 1900' },
                        max: { value: new Date().getFullYear() + 1, message: 'Year cannot be in future' }
                      })}
                      type="number"
                      placeholder="e.g., 2024"
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: errors.year ? '#ef4444' : theme.border
                      }}
                    />
                    {errors.year && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <span>⚠️</span> {(errors.year.message as string)}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                  Short Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  {...register('shortDescription', { required: 'Short description is required' })}
                  placeholder="Brief description shown in listings (max 150 characters)"
                  rows={2}
                  className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                  style={{ 
                    backgroundColor: theme.background,
                    borderColor: errors.shortDescription ? '#ef4444' : theme.border
                  }}
                />
                {errors.shortDescription && (
                  <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                    <span>⚠️</span> {(errors.shortDescription.message as string)}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                  Full Description
                </label>
                <textarea
                  {...register('description')}
                  placeholder="Detailed description about the vehicle..."
                  rows={4}
                  className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                  style={{ 
                    backgroundColor: theme.background,
                    borderColor: theme.border
                  }}
                />
              </div>
            </motion.div>
          )}

          {/* Pricing Tab - Fixed PKR Overlap */}
          {activeTab === 'pricing' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: theme.textPrimary }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: theme.primary + '15' }}>
                    💰
                  </div>
                  Pricing Details (PKR)
                </h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Daily Rate <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      {/* Fixed PKR label with better styling */}
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
                        <div className="px-2 py-1 rounded-md text-sm font-medium" 
                          style={{ 
                            backgroundColor: theme.primary + '20',
                            color: theme.primary
                          }}>
                          PKR
                        </div>
                      </div>
                      <input
                        {...register('pricePerDay', { 
                          required: 'Daily rate is required',
                          min: { value: 0, message: 'Rate must be positive' }
                        })}
                        type="number"
                        placeholder="0.00"
                        className="w-full pl-20 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        style={{ 
                          backgroundColor: theme.background,
                          borderColor: errors.pricePerDay ? '#ef4444' : theme.border
                        }}
                      />
                    </div>
                    {errors.pricePerDay && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <span>⚠️</span> {(errors.pricePerDay.message as string)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Weekly Rate
                    </label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
                        <div className="px-2 py-1 rounded-md text-sm font-medium" 
                          style={{ 
                            backgroundColor: theme.primary + '20',
                            color: theme.primary
                          }}>
                          PKR
                        </div>
                      </div>
                      <input
                        {...register('rentPerWeek')}
                        type="number"
                        placeholder="0.00"
                        className="w-full pl-20 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        style={{ 
                          backgroundColor: theme.background,
                          borderColor: theme.border
                        }}
                      />
                    </div>
                    <p className="text-xs mt-1" style={{ color: theme.textSecondary }}>
                      Optional (Auto: Daily × 7 × 0.9)
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Monthly Rate
                    </label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
                        <div className="px-2 py-1 rounded-md text-sm font-medium" 
                          style={{ 
                            backgroundColor: theme.primary + '20',
                            color: theme.primary
                          }}>
                          PKR
                        </div>
                      </div>
                      <input
                        {...register('rentPerMonth')}
                        type="number"
                        placeholder="0.00"
                        className="w-full pl-20 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        style={{ 
                          backgroundColor: theme.background,
                          borderColor: theme.border
                        }}
                      />
                    </div>
                    <p className="text-xs mt-1" style={{ color: theme.textSecondary }}>
                      Optional (Auto: Daily × 30 × 0.8)
                    </p>
                  </div>
                </div>
                <div className="mt-4 p-4 rounded-xl border" 
                  style={{ 
                    backgroundColor: theme.primary + '08',
                    borderColor: theme.border
                  }}>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: theme.primary, color: 'white' }}>
                      💡
                    </div>
                    <div>
                      <p className="font-medium text-sm" style={{ color: theme.textPrimary }}>
                        Pro Tip: Auto Calculation
                      </p>
                      <p className="text-sm mt-1" style={{ color: theme.textSecondary }}>
                        Leave weekly/monthly rates empty for automatic calculation (10% weekly discount, 20% monthly discount)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Specifications Tab */}
          {activeTab === 'specs' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: theme.textPrimary }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: theme.primary + '15' }}>
                    ⚙️
                  </div>
                  Technical Specifications
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Seating Capacity <span className="text-red-500">*</span>
                    </label>
                    <input
                      {...register('seats', { required: 'Seating capacity is required' })}
                      type="number"
                      placeholder="e.g., 5"
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: errors.seats ? '#ef4444' : theme.border
                      }}
                    />
                    {errors.seats && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <span>⚠️</span> {(errors.seats.message as string)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Transmission <span className="text-red-500">*</span>
                    </label>
                    <select
                      {...register('transmission', { required: 'Transmission is required' })}
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all cursor-pointer appearance-none"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: errors.transmission ? '#ef4444' : theme.border
                      }}
                    >
                      <option value="">Select Transmission</option>
                      {transmissionOptions.map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                    {errors.transmission && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <span>⚠️</span> {(errors.transmission.message as string)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Fuel Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      {...register('fuelType', { required: 'Fuel type is required' })}
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all cursor-pointer appearance-none"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: errors.fuelType ? '#ef4444' : theme.border
                      }}
                    >
                      <option value="">Select Fuel Type</option>
                      {fuelTypeOptions.map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                    {errors.fuelType && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <span>⚠️</span> {(errors.fuelType.message as string)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Air Conditioning
                    </label>
                    <select
                      {...register('ac')}
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all cursor-pointer appearance-none"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: theme.border
                      }}
                    >
                      <option value="">Select Option</option>
                      <option value="true">Yes</option>
                      <option value="false">No</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Mileage
                    </label>
                    <input
                      {...register('mileage')}
                      placeholder="e.g., 15 km/l"
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: theme.border
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Color
                    </label>
                    <input
                      {...register('color')}
                      placeholder="e.g., White, Black"
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: theme.border
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Engine Capacity
                    </label>
                    <input
                      {...register('engineCapacity')}
                      placeholder="e.g., 2.0L"
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: theme.border
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Damage Notes
                    </label>
                    <textarea
                      {...register('damageNotes')}
                      placeholder="Any existing damage or notes..."
                      rows={2}
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: theme.border
                      }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Contact Tab */}
          {activeTab === 'contact' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: theme.textPrimary }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: theme.primary + '15' }}>
                    📞
                  </div>
                  Contact Information
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      {...register('phoneNumber', { required: 'Phone number is required' })}
                      placeholder="e.g., +923001234567"
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: errors.phoneNumber ? '#ef4444' : theme.border
                      }}
                    />
                    {errors.phoneNumber && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <span>⚠️</span> {(errors.phoneNumber.message as string)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      WhatsApp Number
                    </label>
                    <input
                      {...register('whatsappNumber')}
                      placeholder="e.g., +923001234567"
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: theme.border
                      }}
                    />
                  </div>
                </div>
                <div className="mt-4 p-4 rounded-xl border" 
                  style={{ 
                    backgroundColor: theme.primary + '08',
                    borderColor: theme.border
                  }}>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: theme.primary, color: 'white' }}>
                      📱
                    </div>
                    <div>
                      <p className="font-medium text-sm" style={{ color: theme.textPrimary }}>
                        Contact Information Note
                      </p>
                      <p className="text-sm mt-1" style={{ color: theme.textSecondary }}>
                        Both numbers can be the same. WhatsApp number enables direct messaging for customers.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Features Tab - Fixed Add Button */}
          {activeTab === 'features' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: theme.textPrimary }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: theme.primary + '15' }}>
                    ✨
                  </div>
                  Features & Amenities
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Add Features
                    </label>
                    
                    {/* Feature Input Field */}
                    <div className="space-y-3">
                      <input
                        value={featureInput}
                        onChange={(e) => setFeatureInput(e.target.value)}
                        placeholder="e.g., GPS Navigation, Sunroof, Child Seat"
                        className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        style={{ 
                          backgroundColor: theme.background,
                          borderColor: theme.border
                        }}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            addFeature()
                          }
                        }}
                      />
                      
                      {/* Add Button on Separate Line */}
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={addFeature}
                          className="px-6 py-3 font-medium rounded-xl hover:shadow-lg transition-all whitespace-nowrap w-full sm:w-auto"
                          style={{ 
                            backgroundColor: theme.primary,
                            color: 'white'
                          }}
                        >
                          Add Feature
                        </button>
                      </div>
                    </div>
                    
                    <p className="text-sm mt-2" style={{ color: theme.textSecondary }}>
                      Press Enter or click "Add Feature" to include features
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Current Features ({features.length})
                    </label>
                    {features.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {features.map((f: string, i: number) => (
                          <div
                            key={i}
                            className="px-4 py-2 rounded-xl inline-flex items-center gap-2 group hover:shadow-sm transition-all"
                            style={{ 
                              backgroundColor: theme.primary + '10',
                              border: `1px solid ${theme.border}`
                            }}
                          >
                            <span className="text-sm font-medium" style={{ color: theme.primary }}>{f}</span>
                            <button
                              type="button"
                              onClick={() => removeFeature(i)}
                              className="w-6 h-6 rounded-full flex items-center justify-center text-xs hover:scale-110 transition-transform"
                              style={{ 
                                backgroundColor: theme.primary + '20',
                                color: theme.primary
                              }}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-6 border border-dashed rounded-xl text-center"
                        style={{ 
                          borderColor: theme.border,
                          backgroundColor: theme.background
                        }}>
                        <p className="text-gray-500">No features added yet</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Media Tab */}
          {activeTab === 'media' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: theme.textPrimary }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: theme.primary + '15' }}>
                    🖼️
                  </div>
                  Vehicle Media
                </h3>
                
                {/* Image Upload Section */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Upload Image
                    </label>
                    <div className="border-2 border-dashed rounded-xl p-8 text-center hover:border-blue-400 transition-colors"
                      style={{ 
                        borderColor: theme.border,
                        backgroundColor: theme.background
                      }}>
                      <input
                        type="file"
                        onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
                        className="hidden"
                        id="file-upload"
                        accept="image/*"
                      />
                      <label htmlFor="file-upload" className="cursor-pointer">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: theme.primary + '15' }}>
                          {uploading ? (
                            <svg className="w-8 h-8 animate-spin" fill="none" viewBox="0 0 24 24"
                              style={{ color: theme.primary }}>
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                          ) : (
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5"
                              style={{ color: theme.primary }}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                            </svg>
                          )}
                        </div>
                        <div>
                          <span className="font-medium" style={{ color: theme.primary }}>
                            {uploading ? 'Uploading...' : 'Click to upload'}
                          </span>
                          <p className="text-sm mt-1" style={{ color: theme.textSecondary }}>
                            PNG, JPG, WEBP up to 5MB
                          </p>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Image Preview */}
                  {imageUrl && (
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                        Image Preview
                      </label>
                      <div className="border rounded-xl overflow-hidden"
                        style={{ borderColor: theme.border }}>
                        <img 
                          src={imageUrl} 
                          alt="Vehicle preview" 
                          className="w-full h-64 object-cover"
                        />
                        <div className="p-3 border-t"
                          style={{ 
                            borderColor: theme.border,
                            backgroundColor: theme.background
                          }}>
                          <p className="text-xs truncate" style={{ color: theme.textSecondary }}>
                            {imageUrl}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Image URL Input */}
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.textPrimary }}>
                      Or Enter Image URL
                    </label>
                    <input
                      value={imageUrl}
                      onChange={(e) => { setImageUrl(e.target.value); setValue('imageUrl', e.target.value) }}
                      placeholder="https://example.com/image.jpg"
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      style={{ 
                        backgroundColor: theme.background,
                        borderColor: theme.border
                      }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Form Actions */}
        <div className="mt-8 pt-8 border-t" style={{ borderColor: theme.border }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-sm" style={{ color: theme.textSecondary }}>
              {car._id ? `Editing: ${car.make || ''} ${car.model || ''}` : 'Creating new vehicle'}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-3 border rounded-xl font-medium hover:shadow-md transition-all whitespace-nowrap"
                style={{ 
                  color: theme.textPrimary,
                  borderColor: theme.border
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-8 py-3 font-semibold rounded-xl hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed whitespace-nowrap"
                style={{ 
                  backgroundColor: theme.primary,
                  color: 'white'
                }}
              >
                {saving ? (
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Saving...
                  </span>
                ) : (
                  car._id ? 'Update Vehicle' : 'Add Vehicle'
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
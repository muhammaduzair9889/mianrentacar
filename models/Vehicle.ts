import mongoose, { Schema } from 'mongoose'

// Define the Vehicle Image Schema
const VehicleImageSchema = new Schema({
  url: {
    type: String,
    required: [true, 'Image URL is required'],
    trim: true,
    validate: {
      validator: (v: string) => typeof v === 'string' && v.trim().length > 0,
      message: 'Invalid image URL'
    }
  },
  publicId: {
    type: String,
    default: ''
  },
  isPrimary: {
    type: Boolean,
    default: false
  }
}, {
  _id: false,
  timestamps: false
})

// Define the Vehicle Schema
const VehicleSchema = new Schema({
  // Basic Information
  name: { 
    type: String, 
    required: [true, 'Vehicle name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long']
  },
  make: { 
    type: String, 
    trim: true,
    required: [true, 'Vehicle make/brand is required']
  },
  model: { 
    type: String, 
    trim: true,
    required: [true, 'Vehicle model is required']
  },
  year: { 
    type: Number,
    required: [true, 'Vehicle year is required'],
    min: [1900, 'Year must be after 1900'],
    max: [new Date().getFullYear() + 1, 'Year cannot be in the future']
  },
  
  // Descriptions
  shortDescription: { 
    type: String, 
    required: [true, 'Short description is required'],
    trim: true,
    maxlength: [200, 'Short description cannot exceed 200 characters']
  },
  description: { 
    type: String, 
    trim: true,
    default: ''
  },
  damageNotes: { 
    type: String, 
    trim: true,
    default: ''
  },
  
  // Pricing
  pricePerDay: { 
    type: Number, 
    required: [true, 'Daily price is required'],
    min: [0, 'Price cannot be negative']
  },
  rentPerDay: { 
    type: Number,
    min: [0, 'Rent cannot be negative']
  },
  rentPerWeek: { 
    type: Number,
    min: [0, 'Rent cannot be negative']
  },
  rentPerMonth: { 
    type: Number,
    min: [0, 'Rent cannot be negative']
  },
  
  // Images - CRITICAL: Must include isPrimary field
  imagePublicId: { 
    type: String, 
    default: '' 
  },
  imageUrl: { 
    type: String, 
    default: '' 
  },
  images: { 
    type: [VehicleImageSchema], 
    default: []
  },
  
  // Features & Specifications
  tags: { 
    type: [String], 
    default: [] 
  },
  features: { 
    type: [String], 
    default: [] 
  },
  fuelType: { 
    type: String,
    enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', ''],
    default: 'Petrol'
  },
  transmission: { 
    type: String,
    enum: ['Automatic', 'Manual', 'Semi-Automatic', ''],
    default: 'Manual'
  },
  seats: { 
    type: Number,
    required: [true, 'Seating capacity is required'],
    min: [1, 'Vehicle must have at least 1 seat'],
    default: 5
  },
  ac: { 
    type: Boolean, 
    default: true 
  },
  
  // Availability
  isAvailable: { 
    type: Boolean, 
    default: true 
  },
  
  // Contact Information
  phoneNumber: { 
    type: String, 
    required: [true, 'Phone number is required'],
    trim: true
  },
  whatsappNumber: { 
    type: String, 
    trim: true,
    default: ''
  },

  // City / Branch
  cityId: {
    type: Schema.Types.ObjectId,
    ref: 'Location'
  },
  cityName: {
    type: String,
    trim: true,
    default: ''
  },
  viewCount: {
    type: Number,
    default: 0
  },
  
  // Additional Details
  engineCapacity: { 
    type: String, 
    trim: true,
    default: ''
  },
  mileage: { 
    type: String, 
    trim: true,
    default: ''
  },
  color: { 
    type: String, 
    trim: true,
    default: ''
  },
  location: { 
    type: String, 
    trim: true,
    default: ''
  },
  registrationNumber: { 
    type: String, 
    trim: true,
    default: ''
  }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
})

// ========== CRITICAL MIDDLEWARE FIXES ==========

// Pre-save middleware to ensure proper image handling
VehicleSchema.pre('save', function(next) {
  const vehicle = this as any
  
  // If we have an images array
  if (vehicle.images && Array.isArray(vehicle.images) && vehicle.images.length > 0) {
    // Ensure at least one image is marked as primary
    const hasPrimaryImage = vehicle.images.some((img: any) => img.isPrimary)
    if (!hasPrimaryImage) {
      vehicle.images[0].isPrimary = true
    }
    
    // Set imageUrl and imagePublicId from the primary image for backward compatibility
    const primaryImage = vehicle.images.find((img: any) => img.isPrimary) || vehicle.images[0]
    vehicle.imageUrl = primaryImage.url || ''
    vehicle.imagePublicId = primaryImage.publicId || ''
    
    // Ensure all images have required fields
    vehicle.images = vehicle.images.map((img: any) => ({
      url: img.url || '',
      publicId: img.publicId || '',
      isPrimary: Boolean(img.isPrimary)
    }))
  } 
  // If no images array but we have imageUrl (backward compatibility)
  else if (vehicle.imageUrl && vehicle.imageUrl.trim() !== '') {
    vehicle.images = [{
      url: vehicle.imageUrl,
      publicId: vehicle.imagePublicId || '',
      isPrimary: true
    }]
  }
  // If no images at all
  else {
    vehicle.images = []
    vehicle.imageUrl = ''
    vehicle.imagePublicId = ''
  }
  
  // Ensure rentPerDay is set if not provided (use pricePerDay)
  if (!vehicle.rentPerDay && vehicle.pricePerDay > 0) {
    vehicle.rentPerDay = vehicle.pricePerDay
  }
  
  // Ensure pricePerDay is set if not provided (use rentPerDay)
  if (!vehicle.pricePerDay && vehicle.rentPerDay && vehicle.rentPerDay > 0) {
    vehicle.pricePerDay = vehicle.rentPerDay
  }
  
  // Set default values for optional fields
  if (!vehicle.rentPerWeek) vehicle.rentPerWeek = 0
  if (!vehicle.rentPerMonth) vehicle.rentPerMonth = 0
  if (typeof vehicle.ac !== 'boolean') vehicle.ac = true
  if (typeof vehicle.isAvailable !== 'boolean') vehicle.isAvailable = true
  
  // Ensure arrays exist
  if (!Array.isArray(vehicle.tags)) vehicle.tags = []
  if (!Array.isArray(vehicle.features)) vehicle.features = []
  
  // Ensure numeric fields
  if (vehicle.year) vehicle.year = Number(vehicle.year)
  if (vehicle.seats) vehicle.seats = Number(vehicle.seats)
  if (vehicle.pricePerDay) vehicle.pricePerDay = Number(vehicle.pricePerDay)
  if (vehicle.rentPerDay) vehicle.rentPerDay = Number(vehicle.rentPerDay)

  // Normalize city name for easier search
  if (vehicle.cityName && typeof vehicle.cityName === 'string') {
    vehicle.cityName = vehicle.cityName.trim()
  }
  
  next()
})

// Post-save middleware for debugging
VehicleSchema.post('save', function(doc) {
  console.log('✅ Vehicle saved successfully:', {
    id: doc._id,
    name: doc.name,
    totalImages: doc.images?.length || 0,
    primaryImage: doc.images?.find((img: any) => img.isPrimary)?.url || 'none'
  })
})

// Create indexes for better query performance
VehicleSchema.index({ name: 1, make: 1, model: 1 })
VehicleSchema.index({ pricePerDay: 1 })
VehicleSchema.index({ isAvailable: 1 })
VehicleSchema.index({ fuelType: 1 })
VehicleSchema.index({ transmission: 1 })
VehicleSchema.index({ cityId: 1 })
VehicleSchema.index({ cityName: 1 })

// Export the model
export default mongoose.models.Vehicle || mongoose.model('Vehicle', VehicleSchema)
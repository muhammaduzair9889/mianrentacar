import mongoose, { Schema } from 'mongoose'

const BookingSchema = new Schema({
  vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  cityId: { type: Schema.Types.ObjectId, ref: 'Location' },
  cityName: { type: String, trim: true, default: '' },
  
  // Customer Information
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  customerPhone: { type: String, required: true },
  
  // Legacy support for old field names
  name: { type: String },
  email: { type: String },
  phone: { type: String },
  
  // Booking Dates
  pickupDate: { type: Date, required: true },
  dropoffDate: { type: Date, required: true },
  numberOfDays: { type: Number, default: 1 },
  
  // Legacy support
  startDate: { type: Date },
  endDate: { type: Date },
  
  // Booking Type & Services
  bookingType: { 
    type: String, 
    enum: ['quick', 'advance'], 
    default: 'quick' 
  },
  additionalServices: [
    {
      type: String,
      enum: ['driver', 'insurance', 'gps', 'childSeat']
    }
  ],
  notes: { type: String, default: '' },
  
  // Pricing
  totalPrice: { type: Number, required: true },
  
  // Admin-specific fields for manual bookings
  durationAmount: { type: Number, default: 0 },
  durationUnit: { type: String, enum: ['hours', 'days', 'weeks'], default: 'days' },
  profit: { type: Number, default: 0 },
  adminNote: { type: String },
  
  // Status & Tracking
  status: { 
    type: String, 
    enum: ['pending', 'new', 'contacted', 'confirmed', 'completed', 'cancelled'], 
    default: 'pending' 
  },
  source: { type: String, default: 'website' },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
})

// Keep updatedAt fresh on status changes
BookingSchema.pre('save', function(next) {
  this.updatedAt = new Date()
  next()
})

export default mongoose.models.Booking || mongoose.model('Booking', BookingSchema)
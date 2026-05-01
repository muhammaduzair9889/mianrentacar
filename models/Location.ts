import mongoose, { Schema } from 'mongoose'

const LocationSchema = new Schema({
  name: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  country: { type: String, default: 'Pakistan', trim: true },
  address: { type: String, default: '', trim: true },
  phone: { type: String, default: '', trim: true },
  whatsapp: { type: String, default: '', trim: true },
  email: { type: String, default: '', trim: true },
  googleMapsUrl: { type: String, default: '', trim: true },
  coordinates: {
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null }
  },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
})

LocationSchema.pre('save', function(next) {
  this.updatedAt = new Date()
  next()
})

LocationSchema.index({ city: 1 })
LocationSchema.index({ isActive: 1 })

export default mongoose.models.Location || mongoose.model('Location', LocationSchema)

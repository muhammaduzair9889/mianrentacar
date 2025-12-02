import mongoose, { Schema } from 'mongoose'

const VehicleSchema = new Schema({
  name: { type: String, required: true }, // full printable name
  make: String,
  model: String,
  year: Number,
  shortDescription: String,
  description: String,
  damageNotes: String,
  pricePerDay: { type: Number, default: 0 },
  rentPerDay: { type: Number },
  rentPerWeek: { type: Number, default: 0 },
  rentPerMonth: { type: Number, default: 0 },
  imagePublicId: String,
  imageUrl: String,
  tags: [String],
  features: [String],
  fuelType: String,
  transmission: String,
  seats: Number,
  ac: { type: Boolean, default: true },
  availability: { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: true },
  phoneNumber: String,
  whatsappNumber: String,
  engineCapacity: String,
  mileage: String,
  color: String,
  createdAt: { type: Date, default: Date.now }
})

export default mongoose.models.Vehicle || mongoose.model('Vehicle', VehicleSchema)
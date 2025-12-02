import mongoose, { Schema } from 'mongoose'

const ReviewSchema = new Schema({
  vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle' },
  carId: { type: Schema.Types.ObjectId, ref: 'Vehicle' }, // Deprecated: use vehicleId instead
  name: String,
  title: String,
  rating: Number,
  comment: String,
  verified: { type: Boolean, default: false },
  approved: { type: Boolean, default: false },
  featured: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
})

export default mongoose.models.Review || mongoose.model('Review', ReviewSchema)
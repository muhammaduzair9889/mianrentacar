import mongoose, { Schema } from 'mongoose'

const BookingSchema = new Schema({
  vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  totalPrice: { type: Number, required: true },
  // duration: number + unit (hours|days|weeks) for admin/manual bookings
  durationAmount: { type: Number, default: 0 },
  durationUnit: { type: String, enum: ['hours', 'days', 'weeks'], default: 'days' },
  // profit recorded by admin when manually adding a booking
  profit: { type: Number, default: 0 },
  adminNote: { type: String },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
})

export default mongoose.models.Booking || mongoose.model('Booking', BookingSchema)
import mongoose, { Schema } from 'mongoose'

const InquirySchema = new Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: { type: String, trim: true, default: '' },
  cityId: { type: Schema.Types.ObjectId, ref: 'Location' },
  cityName: { type: String, trim: true },
  vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle' },
  pickupDate: { type: Date },
  message: { type: String, trim: true },
  status: { 
    type: String, 
    enum: ['new', 'contacted', 'confirmed', 'cancelled'], 
    default: 'new'
  },
  source: { type: String, default: 'website' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
})

InquirySchema.pre('save', function(next) {
  this.updatedAt = new Date()
  next()
})

InquirySchema.index({ status: 1 })
InquirySchema.index({ cityId: 1 })
InquirySchema.index({ vehicleId: 1 })

export default mongoose.models.Inquiry || mongoose.model('Inquiry', InquirySchema)

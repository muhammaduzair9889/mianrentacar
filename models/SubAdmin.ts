import mongoose from 'mongoose'

const subAdminSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedCities: [{
    type: String,
    required: true
  }],
  office: {
    location: String,
    phone: String,
    whatsapp: String,
    email: String,
    city: String
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  carsAdded: {
    type: Number,
    default: 0
  },
  bookingsCreated: {
    type: Number,
    default: 0
  }
}, { timestamps: true })

export const SubAdmin = mongoose.models.SubAdmin || mongoose.model('SubAdmin', subAdminSchema)

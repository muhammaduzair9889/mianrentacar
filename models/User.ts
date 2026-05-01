import mongoose, { Schema } from 'mongoose'

const UserSchema = new Schema({
  email: { type: String, unique: true, required: true },
  passwordHash: { type: String, required: true },
  name: { type: String, default: 'Admin' },
  role: { 
    type: String, 
    enum: ['super-admin', 'admin', 'sub-admin', 'user'],
    default: 'admin' 
  },
  assignedCities: [{
    type: String
  }],
  officeLocation: {
    address: String,
    city: String,
    phone: String,
    whatsapp: String,
    email: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
})

export default mongoose.models.User || mongoose.model('User', UserSchema)
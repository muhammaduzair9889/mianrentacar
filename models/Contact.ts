import mongoose, { Schema } from 'mongoose'

const ContactSchema = new Schema({
  name: String,
  email: String,
  message: String,
  phone: String,
  createdAt: { type: Date, default: Date.now }
})

export default mongoose.models.Contact || mongoose.model('Contact', ContactSchema)
/**
 * Migration script: ensure all vehicles have new fields (features, rents, contacts)
 * Run with: node scripts/migrate-add-features.js
 */
const mongoose = require('mongoose')
require('dotenv').config({ path: '.env.local' })
const MONGODB_URI = process.env.MONGODB_URI
if (!MONGODB_URI) {
  console.error('MONGODB_URI not set')
  process.exit(1)
}

async function run() {
  await mongoose.connect(MONGODB_URI)
  const Vehicle = mongoose.model('Vehicle', new mongoose.Schema({}, { strict: false }), 'vehicles')
  const docs = await Vehicle.find({}).lean()
  console.log(`Found ${docs.length} vehicles`)
  for (const v of docs) {
    const update = {}
    if (!Array.isArray(v.features)) update.features = []
    if (v.pricePerDay && !v.rentPerDay) update.rentPerDay = v.pricePerDay
    if (v.rentPerWeek === undefined) update.rentPerWeek = 0
    if (v.rentPerMonth === undefined) update.rentPerMonth = 0
    if (v.isAvailable === undefined) update.isAvailable = v.availability === undefined ? true : v.availability
    if (!v.phoneNumber) update.phoneNumber = ''
    if (!v.whatsappNumber) update.whatsappNumber = ''
    if (!v.engineCapacity) update.engineCapacity = ''
    if (Object.keys(update).length) {
      await Vehicle.updateOne({ _id: v._id }, { $set: update })
      console.log(`Updated vehicle ${v._id} ->`, update)
    }
  }
  console.log('Migration done')
  process.exit(0)
}
run().catch(err => { console.error(err); process.exit(1) })

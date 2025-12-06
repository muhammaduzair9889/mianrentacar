/**
 * Migration script: ensure all vehicles have new fields (features, rents, contacts, images)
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
  
  let imagesMigrated = 0
  
  for (const v of docs) {
    const update = {}
    
    // Ensure features array exists
    if (!Array.isArray(v.features)) update.features = []
    
    // Ensure rent fields exist
    if (v.pricePerDay && !v.rentPerDay) update.rentPerDay = v.pricePerDay
    if (v.rentPerWeek === undefined) update.rentPerWeek = 0
    if (v.rentPerMonth === undefined) update.rentPerMonth = 0
    
    // Ensure availability field
    if (v.isAvailable === undefined) update.isAvailable = v.availability === undefined ? true : v.availability
    
    // Ensure contact fields
    if (!v.phoneNumber) update.phoneNumber = ''
    if (!v.whatsappNumber) update.whatsappNumber = ''
    
    // Ensure engine capacity
    if (!v.engineCapacity) update.engineCapacity = ''
    
    // MIGRATE IMAGES ARRAY - NEW
    if (!v.images || !Array.isArray(v.images) || v.images.length === 0) {
      if (v.imageUrl && v.imageUrl.trim() !== '') {
        update.images = [{
          url: v.imageUrl,
          publicId: v.imagePublicId || undefined
        }]
        imagesMigrated++
        console.log(`🚀 Added images array for vehicle ${v._id}: ${v.make || ''} ${v.model || ''}`)
      }
    }
    
    if (Object.keys(update).length) {
      await Vehicle.updateOne({ _id: v._id }, { $set: update })
      console.log(`✅ Updated vehicle ${v._id} ->`, Object.keys(update))
    }
  }
  
  console.log(`\n📊 Migration Summary:`)
  console.log(`Total vehicles processed: ${docs.length}`)
  console.log(`Images arrays migrated: ${imagesMigrated}`)
  
  // Count vehicles with images array
  const vehiclesWithImages = await Vehicle.countDocuments({ 
    images: { $exists: true, $ne: [] },
    'images.0': { $exists: true }
  })
  console.log(`Vehicles now with images array: ${vehiclesWithImages}`)
  
  console.log('\nMigration done ✅')
  process.exit(0)
}

run().catch(err => { 
  console.error('Migration error:', err) 
  process.exit(1) 
})
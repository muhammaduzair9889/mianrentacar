/**
 * Migration script specifically for images array
 * Run with: node scripts/migrate-images.js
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
  
  // Use the actual Vehicle model with images field
  const Vehicle = mongoose.model('Vehicle', new mongoose.Schema({
    images: [{
      url: String,
      publicId: String
    }],
    imageUrl: String,
    imagePublicId: String,
    make: String,
    model: String,
    year: Number
  }, { strict: false }), 'vehicles')
  
  const vehicles = await Vehicle.find({}).lean()
  console.log(`Found ${vehicles.length} vehicles`)
  
  let migratedCount = 0
  let alreadyMigrated = 0
  
  for (const vehicle of vehicles) {
    try {
      // Check if already has images array with content
      if (vehicle.images && Array.isArray(vehicle.images) && vehicle.images.length > 0) {
        alreadyMigrated++
        continue
      }
      
      // If imageUrl exists but no images array, migrate it
      if (vehicle.imageUrl && vehicle.imageUrl.trim() !== '') {
        const imagesArray = [{
          url: vehicle.imageUrl,
          publicId: vehicle.imagePublicId || undefined
        }]
        
        await Vehicle.updateOne(
          { _id: vehicle._id },
          { $set: { images: imagesArray } }
        )
        
        migratedCount++
        console.log(`✅ Migrated: ${vehicle.make || ''} ${vehicle.model || ''} (${vehicle.year})`)
      }
    } catch (err) {
      console.error(`❌ Error migrating vehicle ${vehicle._id}:`, err.message)
    }
  }
  
  console.log(`\n📊 Migration Summary:`)
  console.log(`Total vehicles: ${vehicles.length}`)
  console.log(`Already had images: ${alreadyMigrated}`)
  console.log(`Newly migrated: ${migratedCount}`)
  console.log(`Still without images: ${vehicles.length - alreadyMigrated - migratedCount}`)
  
  // Count after migration
  const afterMigration = await Vehicle.countDocuments({ 
    images: { $exists: true, $ne: [] },
    'images.0': { $exists: true }
  })
  console.log(`Vehicles with images array after migration: ${afterMigration}`)
  
  console.log('\n✅ Image migration completed!')
  process.exit(0)
}

run().catch(err => { 
  console.error('Migration error:', err) 
  process.exit(1) 
})
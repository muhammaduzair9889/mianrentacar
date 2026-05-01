require('dotenv').config();
const mongoose = require('mongoose');

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/car-rental';

// Location Schema
const locationSchema = new mongoose.Schema({
  city: { type: String, required: true, unique: true },
  address: String,
  phone: String,
  email: String,
  coordinates: {
    lat: Number,
    lng: Number
  }
}, { timestamps: true });

const Location = mongoose.models.Location || mongoose.model('Location', locationSchema);

const sampleLocations = [
  {
    city: 'Lahore',
    address: 'Dilsshad Street, Daroghe Wala, Lahore',
    phone: '+92 320 4813073',
    email: 'mainrenttours@gmail.com',
    coordinates: { lat: 31.5204, lng: 74.3587 }
  },
  {
    city: 'Karachi',
    address: 'Main Boulevard, Gulshan-e-Iqbal, Karachi',
    phone: '+92 321 1234567',
    email: 'karachi@mainrenttours.com',
    coordinates: { lat: 24.8607, lng: 67.0011 }
  },
  {
    city: 'Islamabad',
    address: 'Blue Area, F-6, Islamabad',
    phone: '+92 322 7654321',
    email: 'islamabad@mainrenttours.com',
    coordinates: { lat: 33.6844, lng: 73.0479 }
  },
  {
    city: 'Multan',
    address: 'Chungi No. 9, Multan',
    phone: '+92 323 9876543',
    email: 'multan@mainrenttours.com',
    coordinates: { lat: 30.1575, lng: 71.5249 }
  },
  {
    city: 'Faisalabad',
    address: 'Kohinoor City, Faisalabad',
    phone: '+92 324 5556677',
    email: 'faisalabad@mainrenttours.com',
    coordinates: { lat: 31.4504, lng: 73.1350 }
  }
];

async function seedLocations() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing locations
    await Location.deleteMany({});
    console.log('🗑️  Cleared existing locations');

    // Insert new locations
    const inserted = await Location.insertMany(sampleLocations);
    console.log(`✅ Inserted ${inserted.length} locations:`);
    inserted.forEach(loc => {
      console.log(`   📍 ${loc.city} - ${loc.address}`);
    });

    console.log('\n🎉 Location seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding locations:', error);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
  }
}

seedLocations();

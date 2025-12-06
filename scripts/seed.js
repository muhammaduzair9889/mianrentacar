/**
 * Seed script: Populate MongoDB with admin user and sample car data
 * Run with: node scripts/seed.js
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('Error: MONGODB_URI not set in .env.local');
  process.exit(1);
}

// Define schemas inline for seeding
const UserSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  passwordHash: { type: String, required: true },
  name: { type: String, default: 'Admin' },
  role: { type: String, default: 'admin' },
  createdAt: { type: Date, default: Date.now }
});

const VehicleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  make: String,
  model: String,
  year: Number,
  shortDescription: String,
  description: String,
  damageNotes: String,
  pricePerDay: { type: Number, default: 0 },
  rentPerDay: Number,
  rentPerWeek: Number,
  rentPerMonth: Number,
  imagePublicId: String,
  imageUrl: String,
  
  // ADD IMAGES ARRAY
  images: [{
    url: String,
    publicId: String
  }],
  
  tags: [String],
  features: [String],
  fuelType: String,
  transmission: String,
  seats: Number,
  ac: { type: Boolean, default: true },
  availability: { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: true },
  phoneNumber: String,
  whatsappNumber: String,
  engineCapacity: String,
  mileage: String,
  color: String,
  createdAt: { type: Date, default: Date.now }
});

const ReviewSchema = new mongoose.Schema({
  vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
  name: String,
  title: String,
  rating: Number,
  comment: String,
  approved: { type: Boolean, default: false },
  featured: { type: Boolean, default: false },
  verified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
const Vehicle = mongoose.model('Vehicle', VehicleSchema);
const Review = mongoose.model('Review', ReviewSchema);

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    // Clean up the URI
    let dbUri = MONGODB_URI.trim();
    // Ensure it ends with database name, not trailing slash
    if (dbUri.endsWith('/')) {
      dbUri = dbUri.slice(0, -1);
    }
    await mongoose.connect(dbUri);
    console.log('✓ Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Vehicle.deleteMany({});
    await Review.deleteMany({});

    // Create admin user
    console.log('Creating admin user...');
    const adminEmail = 'admin@carrental.com';
    const adminPassword = 'Admin@123';
    const adminHash = await bcrypt.hash(adminPassword, 10);
    const admin = await User.create({
      email: adminEmail,
      passwordHash: adminHash,
      name: 'Admin User',
      role: 'admin'
    });
    console.log(`✓ Admin created: ${adminEmail} / ${adminPassword}`);

    // Insert sample vehicles WITH IMAGES ARRAY
    console.log('Inserting sample vehicles...');
    const sampleVehicles = [
      {
        name: 'Toyota Camry 2023',
        make: 'Toyota',
        model: 'Camry',
        year: 2023,
        shortDescription: 'Reliable sedan with excellent fuel economy',
        description: 'Brand new Toyota Camry with all modern features. Perfect for business trips and family outings.',
        pricePerDay: 45,
        rentPerDay: 45,
        rentPerWeek: 280,
        rentPerMonth: 900,
        // ADD IMAGES ARRAY
        images: [
          { 
            url: 'https://res.cloudinary.com/dfifdk8if/image/upload/v1764642220/main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr.jpg',
            publicId: 'main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr'
          }
        ],
        features: ['Fully Insured', 'Regular Maintenance', 'GPS'],
        phoneNumber: '+923001234567',
        whatsappNumber: '923001234567',
        engineCapacity: '2.5L',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seats: 5,
        ac: true,
        availability: true,
        isAvailable: true,
        mileage: '5000 km',
        color: 'Silver',
        tags: ['sedan', 'automatic', 'new']
      },
      {
        name: 'Honda Civic 2022',
        make: 'Honda',
        model: 'Civic',
        year: 2022,
        shortDescription: 'Sporty and fuel-efficient compact car',
        description: 'Honda Civic in excellent condition. Great for city driving with sporty handling.',
        pricePerDay: 40,
        rentPerDay: 40,
        rentPerWeek: 250,
        rentPerMonth: 800,
        // ADD IMAGES ARRAY
        images: [
          { 
            url: 'https://res.cloudinary.com/dfifdk8if/image/upload/v1764642220/main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr.jpg',
            publicId: 'main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr'
          }
        ],
        features: ['Fuel Efficient', 'Bluetooth'],
        phoneNumber: '+923001234568',
        whatsappNumber: '923001234568',
        engineCapacity: '2.0L',
        fuelType: 'Petrol',
        transmission: 'Manual',
        seats: 5,
        ac: true,
        availability: true,
        isAvailable: true,
        mileage: '12000 km',
        color: 'Blue',
        tags: ['compact', 'sporty', 'manual']
      },
      {
        name: 'BMW 3 Series 2023',
        make: 'BMW',
        model: '3 Series',
        year: 2023,
        shortDescription: 'Luxury sedan with premium features',
        description: 'Premium BMW 3 Series. Perfect for those who want luxury and comfort on the road.',
        pricePerDay: 90,
        rentPerDay: 90,
        rentPerWeek: 600,
        rentPerMonth: 2000,
        // ADD IMAGES ARRAY
        images: [
          { 
            url: 'https://res.cloudinary.com/dfifdk8if/image/upload/v1764642220/main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr.jpg',
            publicId: 'main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr'
          }
        ],
        features: ['Premium Sound', 'Leather Seats'],
        phoneNumber: '+923001234569',
        whatsappNumber: '923001234569',
        engineCapacity: '3.0L',
        fuelType: 'Diesel',
        transmission: 'Automatic',
        seats: 5,
        ac: true,
        availability: true,
        isAvailable: true,
        mileage: '3000 km',
        color: 'Black',
        tags: ['luxury', 'sedan', 'premium']
      },
      {
        name: 'Toyota Fortuner 2022',
        make: 'Toyota',
        model: 'Fortuner',
        year: 2022,
        shortDescription: 'Spacious SUV for family adventures',
        description: 'Toyota Fortuner SUV with 7 seats. Ideal for family trips and off-road adventures.',
        pricePerDay: 75,
        rentPerDay: 75,
        rentPerWeek: 520,
        rentPerMonth: 1700,
        // ADD IMAGES ARRAY
        images: [
          { 
            url: 'https://res.cloudinary.com/dfifdk8if/image/upload/v1764642220/main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr.jpg',
            publicId: 'main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr'
          }
        ],
        features: ['7-Seater', 'All Wheel Drive'],
        phoneNumber: '+923001234570',
        whatsappNumber: '923001234570',
        engineCapacity: '3.0L',
        fuelType: 'Diesel',
        transmission: 'Automatic',
        seats: 7,
        ac: true,
        availability: true,
        isAvailable: true,
        mileage: '8000 km',
        color: 'White',
        tags: ['suv', 'family', '7-seater']
      },
      {
        name: 'Hyundai Elantra 2023',
        make: 'Hyundai',
        model: 'Elantra',
        year: 2023,
        shortDescription: 'Affordable and reliable compact sedan',
        description: 'Hyundai Elantra with great value for money. Comfortable and reliable for daily commuting.',
        pricePerDay: 35,
        rentPerDay: 35,
        rentPerWeek: 230,
        rentPerMonth: 700,
        // ADD IMAGES ARRAY
        images: [
          { 
            url: 'https://res.cloudinary.com/dfifdk8if/image/upload/v1764642220/main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr.jpg',
            publicId: 'main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr'
          }
        ],
        features: ['Affordable', 'Comfortable'],
        phoneNumber: '+923001234571',
        whatsappNumber: '923001234571',
        engineCapacity: '1.6L',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seats: 5,
        ac: true,
        availability: true,
        isAvailable: true,
        mileage: '2000 km',
        color: 'Red',
        tags: ['sedan', 'affordable', 'reliable']
      },
      {
        name: 'Suzuki Swift 2022',
        make: 'Suzuki',
        model: 'Swift',
        year: 2022,
        shortDescription: 'Compact hatchback for city driving',
        description: 'Perfect city car. Fuel-efficient and easy to maneuver in traffic.',
        pricePerDay: 30,
        rentPerDay: 30,
        rentPerWeek: 190,
        rentPerMonth: 600,
        // ADD IMAGES ARRAY
        images: [
          { 
            url: 'https://res.cloudinary.com/dfifdk8if/image/upload/v1764642220/main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr.jpg',
            publicId: 'main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr'
          }
        ],
        features: ['Compact', 'Easy to Park'],
        phoneNumber: '+923001234572',
        whatsappNumber: '923001234572',
        engineCapacity: '1.2L',
        fuelType: 'Petrol',
        transmission: 'Manual',
        seats: 5,
        ac: true,
        availability: true,
        isAvailable: true,
        mileage: '15000 km',
        color: 'Green',
        tags: ['hatchback', 'city', 'economical']
      }
    ];

    const insertedVehicles = await Vehicle.insertMany(sampleVehicles);
    console.log(`✓ Inserted ${insertedVehicles.length} sample vehicles`);

    // Insert a couple of approved reviews to show on home page
    console.log('Inserting sample reviews...')
    const reviewSamples = [
      { 
        vehicleId: insertedVehicles[0]._id, 
        name: 'Sara L', 
        rating: 5, 
        comment: 'Amazing service and clean car. Would definitely rent again!', 
        approved: true, 
        featured: true,
        verified: true,
        createdAt: new Date('2024-01-15')
      },
      { 
        vehicleId: insertedVehicles[1]._id, 
        name: 'Ahmed R', 
        rating: 5, 
        comment: 'Very smooth process from booking to return. Great customer support!', 
        approved: true,
        verified: true,
        createdAt: new Date('2024-02-10')
      },
      { 
        vehicleId: insertedVehicles[2]._id, 
        name: 'Maria K', 
        rating: 4, 
        comment: 'Luxury car at reasonable price. Comfortable ride for long trips.', 
        approved: true,
        verified: true,
        createdAt: new Date('2024-03-05')
      }
    ]
    await Review.insertMany(reviewSamples)
    console.log('✓ Inserted sample reviews')

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\nAdmin Credentials:');
    console.log(`  Email: ${adminEmail}`);
    console.log(`  Password: ${adminPassword}`);
    console.log(`\nTotal Vehicles: ${insertedVehicles.length}`);
    console.log(`Total Reviews: ${reviewSamples.length}`);

    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Seeding error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

seed();
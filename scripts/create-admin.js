#!/usr/bin/env node
/**
 * Script to create a new admin user in the database
 * Usage: node scripts/create-admin.js <email> <password> [name]
 * 
 * Examples:
 *   node scripts/create-admin.js admin@example.com MySecure@Pass "John Admin"
 *   node scripts/create-admin.js superadmin@example.com SecurePass123
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const readline = require('readline');
require('dotenv').config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('❌ Error: MONGODB_URI not set in .env.local');
  process.exit(1);
}

// Define User schema inline
const UserSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  passwordHash: { type: String, required: true },
  name: { type: String, default: 'Admin' },
  role: { 
    type: String, 
    enum: ['super-admin', 'admin', 'sub-admin', 'user'],
    default: 'admin' 
  },
  assignedCities: [{ type: String }],
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);

// Interactive prompt helper
function prompt(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function createAdmin() {
  try {
    console.log('🔐 Admin User Creator\n');

    // Get credentials from args or prompt
    let email = process.argv[2];
    let password = process.argv[3];
    let name = process.argv[4] || 'Admin';

    if (!email) {
      email = await prompt('Enter admin email: ');
    }
    if (!password) {
      password = await prompt('Enter admin password: ');
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.error('❌ Invalid email format');
      process.exit(1);
    }

    if (password.length < 6) {
      console.error('❌ Password must be at least 6 characters');
      process.exit(1);
    }

    console.log('\nConnecting to MongoDB...');
    let dbUri = MONGODB_URI.trim();
    if (dbUri.endsWith('/')) {
      dbUri = dbUri.slice(0, -1);
    }
    await mongoose.connect(dbUri);
    console.log('✓ Connected to MongoDB');

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.error(`❌ Admin with email "${email}" already exists`);
      await mongoose.connection.close();
      process.exit(1);
    }

    // Hash password and create admin
    console.log('Creating admin user...');
    const passwordHash = await bcrypt.hash(password, 10);
    const admin = await User.create({
      email,
      passwordHash,
      name,
      role: 'admin',
      status: 'active'
    });

    console.log('\n✅ Admin user created successfully!\n');
    console.log('📝 Admin Credentials:');
    console.log(`   Email:    ${email}`);
    console.log(`   Password: ${password}`);
    console.log(`   Name:     ${name}`);
    console.log(`   Role:     admin`);
    console.log(`   Status:   active`);
    console.log(`\n🔗 Login URL: http://your-domain.com/admin/login`);

    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.code === 11000) {
      console.error('   Email already exists in the database');
    }
    process.exit(1);
  }
}

createAdmin();

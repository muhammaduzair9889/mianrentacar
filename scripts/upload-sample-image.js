// Upload sample image to Cloudinary
const cloudinary = require('cloudinary').v2;
require('dotenv').config({ path: '.env.local' });
const path = require('path');

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const API_KEY = process.env.CLOUDINARY_API_KEY;
const API_SECRET = process.env.CLOUDINARY_API_SECRET;

if (!CLOUD_NAME || !API_KEY || !API_SECRET) {
  console.error('Cloudinary credentials are missing in .env.local. Please add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET');
  process.exit(1);
}

cloudinary.config({ cloud_name: CLOUD_NAME, api_key: API_KEY, api_secret: API_SECRET, secure: true });

const filePath = path.join(__dirname, '..', 'Lamborghini.jpg');

cloudinary.uploader.upload(filePath, { folder: 'main-rent-a-cars-sample' }, function(error, result) {
  if (error) {
    console.error('Upload error:', error);
    process.exit(1);
  }
  console.log('Upload result:', result);
});

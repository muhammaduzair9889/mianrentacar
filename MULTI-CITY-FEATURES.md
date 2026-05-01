# Multi-City Features - Setup and Usage Guide

## ✅ Implemented Features

### 1. **City Dropdown in Top Menu**
- Hover over the **Vehicles** link in the header navigation
- A dropdown will appear showing all available cities
- Click on a city to view vehicles specific to that location
- Click "All Cities" to see all vehicles across locations

### 2. **Multi-City Office Map (Contact Page)**
- Visit `/contact` page
- City selector buttons at the top of the map section
- Click any city to:
  - View location on embedded Google Maps
  - See office address, phone, WhatsApp
  - Get directions via "Get Directions" button

### 3. **City Selection in Car Management**
- Admin Dashboard → Cars → Add New Car
- **City** dropdown field available in the form
- Automatically saves `cityId` and `cityName` to the database
- Required for city-specific vehicle filtering

### 4. **City-Specific Vehicle Pages**
- URLs: `/city/Lahore`, `/city/Karachi`, etc.
- Shows vehicles available only in selected city
- SEO-optimized with city-specific metadata
- Breadcrumb navigation included

### 5. **Admin Location Management**
- Admin Dashboard → **Locations** (sidebar menu)
- Add/Edit/Delete office locations
- Fields:
  - City name
  - Address
  - Phone number
  - WhatsApp number
  - Google Maps URL
  - Active status toggle

---

## 🚀 Setup Instructions

### 1. **Seed Sample Locations**
Run this command to populate your database with 5 sample cities:

```bash
node scripts/seed-locations.js
```

This will add:
- Lahore (Main office)
- Karachi
- Islamabad
- Multan
- Faisalabad

### 2. **Update Existing Vehicles**
If you have existing vehicles without city assignment:

1. Go to Admin Dashboard → Cars
2. Edit each vehicle
3. Select a city from the dropdown
4. Save

Alternatively, run this migration script:

```javascript
// Add to scripts/assign-cities-to-vehicles.js
const mongoose = require('mongoose');
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/car-rental';

async function assignCities() {
  await mongoose.connect(MONGODB_URI);
  
  const Vehicle = mongoose.model('Vehicle');
  const Location = mongoose.model('Location');
  
  const lahore = await Location.findOne({ city: 'Lahore' });
  
  // Assign all vehicles without city to Lahore (or any default city)
  await Vehicle.updateMany(
    { cityId: { $exists: false } },
    { 
      cityId: lahore._id,
      cityName: lahore.city
    }
  );
  
  console.log('✅ Assigned cities to all vehicles');
  await mongoose.disconnect();
}

assignCities();
```

### 3. **Verify Database Schema**

Make sure your `Vehicle` model includes:
```typescript
cityId?: string
cityName?: string
```

Check in `models/Vehicle.ts` - this should already be present.

---

## 📋 How to Test Features

### Test 1: City Dropdown
1. Start dev server: `npm run dev`
2. Navigate to homepage
3. Hover over "Vehicles" in header
4. Verify dropdown shows all cities
5. Click a city → Should navigate to `/city/[CityName]`

### Test 2: Contact Page Map
1. Go to `/contact`
2. Scroll to "Our Offices" section
3. Click different city buttons
4. Verify map updates and shows correct location details

### Test 3: Add Car with City
1. Login as admin
2. Admin Dashboard → Cars → Add New Car
3. Fill in car details
4. Select city from dropdown
5. Save and verify city is stored

### Test 4: City-Specific Vehicles
1. Go to `/city/Lahore`
2. Verify only Lahore vehicles appear
3. Try other cities
4. Test "All Cities" option shows all vehicles

---

## 🔧 Troubleshooting

### Issue: City dropdown not showing
**Solution:**
1. Check if locations exist in database: Visit `/admin/dashboard/locations`
2. If empty, run: `node scripts/seed-locations.js`
3. Verify API route works: Visit `/api/locations` in browser

### Issue: Maps not loading on contact page
**Solution:**
1. Ensure locations have valid `googleMapsUrl` fields
2. Format: `https://www.google.com/maps/embed?pb=...`
3. Get embed URL from Google Maps → Share → Embed map

### Issue: Vehicles not filtering by city
**Solution:**
1. Check vehicles have `cityId` assigned
2. Run migration script to assign cities to existing vehicles
3. Verify API route `/api/vehicles?city=Lahore` returns filtered results

### Issue: Layout metadata error
**Solution:**
The layout uses both server and client components. Make sure:
- Metadata export is at the top
- `'use client'` is placed correctly after metadata
- Import statements are in correct order

---

## 🗃️ Database Schema

### Location Collection
```javascript
{
  _id: ObjectId,
  city: String (unique, required),
  address: String,
  phone: String,
  email: String,
  whatsapp: String,
  googleMapsUrl: String,
  isActive: Boolean,
  coordinates: {
    lat: Number,
    lng: Number
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Vehicle Updates
```javascript
{
  // ... existing fields
  cityId: String,  // Reference to Location._id
  cityName: String, // Denormalized for quick access
  viewCount: Number // For analytics
}
```

---

## 📊 Analytics Integration

The analytics dashboard already includes:
- **Bookings by City** (pie chart)
- **Most Viewed Vehicles** (tracks view count)
- **Monthly Booking Trends**

Visit `/admin/dashboard/stats` to see analytics.

---

## 🎨 UI Components Used

1. **Header Dropdown** (`app/layout.tsx`)
   - Hover-triggered menu
   - Fetches locations on mount
   - Client-side rendering

2. **Contact Map Selector** (`app/contact/page.tsx`)
   - Button group for city selection
   - Google Maps embed integration
   - Responsive design

3. **Car Form City Dropdown** (`components/admin/CarForm.tsx`)
   - Fetches locations from API
   - Saves both ID and name
   - Validation included

4. **City Page** (`app/city/[city]/page.tsx`)
   - Dynamic routing
   - SEO metadata
   - Vehicle filtering

---

## 🔐 Security Notes

- Location management restricted to admin users only
- API routes use JWT authentication
- Vehicle filtering is public (no auth required)
- City URLs are URL-encoded for safety

---

## 📱 Mobile Responsiveness

All features are mobile-optimized:
- City dropdown converts to menu on mobile
- Contact map stacks vertically on small screens
- Touch-friendly buttons and controls

---

## Need Help?

If features still aren't working:
1. Check browser console for errors
2. Verify MongoDB connection
3. Ensure all dependencies installed: `npm install`
4. Restart dev server: `npm run dev`
5. Check Next.js console for build errors

For database issues:
```bash
# Check MongoDB connection
mongosh "your_connection_string"

# List databases
show dbs

# Use your database
use car-rental

# Check collections
db.locations.find()
db.vehicles.find({}, { cityId: 1, cityName: 1, name: 1 })
```

# Main Rent A Cars — Full-Featured Car Rental Platform

This is a production-ready car rental website built with Next.js (App Router), MongoDB, Cloudinary, and deployed on Vercel.

## 🚀 Features

### User-Facing Features
- **Multi-City Support**: Browse vehicles by city with dedicated city pages
- **City Navigation**: Home page displays all available cities with direct links
- **Vehicle Browsing**: Filter by city, fuel type, transmission, features, and price
- **Quick Inquiry Form**: Submit booking requests directly from vehicle detail pages
- **WhatsApp Integration**: Instant chat and call booking
- **Google Maps Integration**: Multi-city office selector with directions
- **No-Login Flow**: Users can browse and submit inquiries without registration
- **Professional SEO**: OpenGraph, Twitter cards, JSON-LD structured data, sitemap.xml
- **Responsive Design**: Mobile-first design with smooth animations

### Admin Dashboard
- **Secure Authentication**: JWT-based admin/staff login
- **Role-Based Access Control**: Admin (full access) vs Staff (view-only)
- **Car Management**: Add/edit/delete vehicles with multi-image upload (Cloudinary)
- **City Assignment**: Assign vehicles to specific cities/branches
- **Booking Management**: View, filter, and update booking status
- **Inquiry Management**: Track and manage customer inquiries
- **Analytics Dashboard**: 
  - Total cars, bookings, inquiries
  - Bookings per city (chart)
  - Monthly booking trends (chart)
  - Most viewed vehicles
- **Export Functions**: Download bookings/inquiries as PDF or CSV
- **Location Management**: Create and manage multiple office locations

### Technical Features
- **Next.js 14** with App Router
- **MongoDB** with Mongoose ODM
- **Cloudinary** for image hosting
- **JWT Authentication** with secure HTTP-only cookies
- **Server Components** for optimal performance
- **API Routes** with role-based authorization
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Recharts** for analytics visualizations

## 📋 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- Cloudinary account

### Installation

1. Clone and install dependencies:
```bash
npm install
```

2. Create `.env.local` with the following variables:
```env
NEXTAUTH_URL=http://localhost:3000
MONGODB_URI=your-mongodb-atlas-connection-string
CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=CLOUD_NAME
NEXT_PUBLIC_BASE_URL=http://localhost:3000
JWT_SECRET=your-very-secret-jwt-key
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## 🗂️ Project Structure

```
app/
├── about/              # About us page
├── admin/              # Admin dashboard
│   ├── login/          # Admin authentication
│   └── dashboard/      # Dashboard pages
│       ├── bookings/   # Booking management
│       ├── cars/       # Vehicle CRUD
│       ├── inquiries/  # Inquiry management
│       ├── locations/  # Office locations
│       ├── reviews/    # Review management
│       └── stats/      # Analytics dashboard
├── api/                # API routes
│   ├── admin/          # Protected admin endpoints
│   ├── auth/           # Authentication
│   ├── bookings/       # Booking operations
│   ├── cars/           # Vehicle listings
│   ├── contact/        # Contact form
│   ├── inquiries/      # Inquiry submissions
│   ├── locations/      # Location data
│   ├── reviews/        # Reviews
│   └── vehicles/       # Public vehicle API
├── city/[city]/        # Dynamic city pages
├── contact/            # Contact page with multi-city maps
├── home/               # Home page with city navigation
├── vehicles/           # Vehicle listing and details
│   └── [id]/           # Vehicle detail with inquiry form
components/
├── admin/              # Admin-specific components
│   └── CarForm.tsx     # Vehicle add/edit form
├── AddReviewForm.tsx
├── BookingForm.tsx
├── CarCard.tsx
├── FeaturedCars.tsx
├── Hero.tsx
├── InquiryForm.tsx     # Quick booking inquiry
├── ProtectedAdmin.tsx  # RBAC wrapper
└── ...
lib/
├── auth.ts             # JWT helpers
├── cloudinary.ts       # Image upload utilities
└── mongodb.ts          # Database connection
models/
├── Booking.ts          # Booking schema (status flow)
├── Inquiry.ts          # Inquiry schema
├── Location.ts         # Office location schema
├── Review.ts
├── User.ts             # Admin/staff users
└── Vehicle.ts          # Vehicle schema (multi-city)
```

## 🔐 Admin Access

### Default Admin Credentials
Create an admin user via MongoDB or use the seed script:
```bash
node scripts/test-admin-add.js
```

### Role-Based Permissions
- **Admin**: Full CRUD access to all resources
- **Staff**: View-only access to bookings, inquiries, and vehicles

## 🌍 Multi-City Features

### For Users
1. **Home Page**: Click any city button to see city-specific vehicles
2. **Vehicles Page**: Use city filter dropdown to browse by location
3. **Contact Page**: Select office location to view address, phone, WhatsApp, and Google Maps

### For Admins
1. **Add Location**: Admin Dashboard → Locations → Add New
2. **Assign Vehicle to City**: When adding/editing a car, select the city from dropdown
3. **View City Analytics**: Stats dashboard shows bookings per city

## 📊 Status Flow

### Booking Status
- **New**: Just submitted
- **Contacted**: Admin reached out to customer
- **Confirmed**: Booking confirmed
- **Cancelled**: Booking cancelled

### Inquiry Status
- **New**: Awaiting review
- **In Progress**: Admin is processing
- **Contacted**: Customer contacted
- **Converted**: Became a booking
- **Closed**: Inquiry closed

## 🎨 SEO Features

- Dynamic meta tags per city and vehicle
- OpenGraph and Twitter card support
- Auto-generated sitemap.xml at `/sitemap.xml`
- robots.txt at `/robots.txt`
- JSON-LD structured data:
  - LocalBusiness schema on home/city pages
  - Vehicle schema on vehicle detail pages

## 📦 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Environment Variables for Production
```env
NEXTAUTH_URL=https://yourdomain.com
MONGODB_URI=mongodb+srv://...
CLOUDINARY_URL=cloudinary://...
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud
NEXT_PUBLIC_BASE_URL=https://yourdomain.com
JWT_SECRET=production-secret-key
```

## 🛠️ API Endpoints

### Public
- `GET /api/vehicles` - List vehicles (with city filters)
- `GET /api/vehicles/[id]` - Vehicle details
- `POST /api/inquiries` - Submit inquiry
- `GET /api/locations` - List office locations
- `POST /api/contact` - Contact form submission

### Admin (Authentication Required)
- `POST /api/admin/login` - Admin login
- `GET /api/admin/me` - Current admin user
- `GET /api/admin/bookings` - List bookings (filter by status/city)
- `PUT /api/bookings/[id]` - Update booking status (admin only)
- `POST /api/admin/cars` - Add vehicle (admin only)
- `PUT /api/admin/cars/[id]` - Update vehicle (admin only)
- `DELETE /api/admin/cars/[id]` - Delete vehicle (admin only)
- `GET /api/admin/inquiries` - List inquiries (staff can view)
- `PUT /api/admin/inquiries/[id]` - Update inquiry (admin only)
- `GET /api/admin/locations` - List locations (staff can view)
- `POST /api/admin/locations` - Add location (admin only)

## 📝 Notes

- All prices are in PKR (Pakistani Rupees)
- Images are hosted on Cloudinary for optimal performance
- MongoDB indexes are configured for fast queries
- Admin dashboard includes real-time analytics
- City-based filtering works across all vehicle listings
- Quick inquiry form is available on every vehicle detail page
- Contact page map selector allows users to get directions to any office

## 🚧 Future Enhancements

- Payment gateway integration
- SMS notifications
- Customer login and booking history
- Multi-language support
- Advanced reporting and insights

---

© 2025 Uzair. Powered by innovation. All Rights Reserved.

# Main Rent A Cars — Module 1 scaffold

This repo contains the Module 1 implementation for the "Main Rent A Cars" app:
Next.js (App Router) + Tailwind + MongoDB + Cloudinary + Vercel Serverless API routes.

Quick start (local):

1. Install
   - node 18+
   - npm/yarn
   - npm install

2. Environment variables (create .env.local):
   NEXTAUTH_URL=http://localhost:3000
   MONGODB_URI=your-mongodb-atlas-connection-string
   CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=CLOUD_NAME
   JWT_SECRET=very_secret_jwt_key

3. Run
   npm run dev

What’s included in Module 1:
- Splash screen (root /) with animated logo, respects reduce-motion
- Home page (/home) with: Hero, Required Documents (5 cards), Featured Cars carousel/grid, Top Reviews, Why Choose Us, Stats, floating WhatsApp & Call buttons
- Vehicles (/vehicles) listing and Vehicle Details (/vehicles/[id])
- About, Contact pages
- Admin Login (/admin/login) and Admin Dashboard stub (/admin/dashboard)
- TailwindCSS setup
- Cloudinary-friendly next.config
- Mongoose connection utility + sample models (Vehicle, Review, User)
- Serverless API route scaffolding for vehicles, reviews, auth (app/api)
- Forms use React Hook Form; data fetching patterns use SWR

Notes & next steps:
- Replace placeholder Cloudinary URLs in sample vehicles with uploaded Cloudinary image public_ids.
- Provide MongoDB Atlas URI and Cloudinary credentials in env.
- Implement full admin CRUD UI in dashboard pages (stubs are present).
- Add production-level validation / rate limiting / more security as needed.

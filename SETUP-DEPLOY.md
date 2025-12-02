# Main Rent A Cars — Setup, Environment, MongoDB & Vercel Deployment Guide

This guide explains how to run, configure, seed, and deploy the Main Rent A Cars project (Modules 1–3 implemented). It covers:
- Required environment variables and where to add them
- Admin credentials and seeding (hashed)
- Where/how to upload the About Us team member images
- How to create and connect to MongoDB Atlas, and how collections are created
- How to test the app locally (seed data, create vehicles/reviews/bookings)
- How to deploy to Vercel and which environment variables to provide

Read through the whole document before starting. Keep the seed endpoint in development only — remove it in production.

---

## Quick status (what’s implemented)
- Module 1: Splash, Home (Hero, Required Documents, Featured Cars, Top Reviews, Why Choose Us, Stats), Vehicles, Vehicle Details, About, Contact, Reviews, Booking form (basic), Cloudinary config, Mongoose, SWR, React Hook Form.
- Module 2: Vehicles page with filters (price/fuel/transmission/tags), pagination (Load more), Vehicle Details full specs, reviews list + add-review form, contact page storing messages, About page with team, Google map embed.
- Module 3: Full admin system:
  - Admin login (POST /api/admin/login) — sets httpOnly JWT cookie `admin_token`.
  - Admin seed (dev-only) endpoint `/api/admin/seed` to create the initial admin (hashed password).
  - Cloudinary upload endpoint POST `/api/upload/cloudinary`.
  - Admin API endpoints to create/update/delete cars, list/delete reviews, list bookings, update booking status.
  - Admin UI pages for Cars / Reviews / Bookings and a dashboard.

Caveats & optional next steps (not required to run):
- Booking conflict prevention is basic; robust overlap checks on booking creation can be added.
- No payment integration (bookings stored as `pending`).
- Admin seed endpoint is dev-only; remove or secure in production.
- Admin UI is functional but minimal — you can enhance UX/validation later.

---

## Environment variables (.env.local)
Create a file `.env.local` at the project root for local development. The app reads these variables at runtime.

Required environment variables (exact names used in code):
- MONGODB_URI — MongoDB Atlas connection string (e.g. mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/<dbname>?retryWrites=true&w=majority)
- JWT_SECRET — secret for signing admin JWT (set to a long random string)
- CLOUDINARY_CLOUD_NAME — Cloudinary cloud name (server-side)
- CLOUDINARY_API_KEY — Cloudinary API key
- CLOUDINARY_API_SECRET — Cloudinary API secret
- NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME — Cloudinary cloud name (exposed to client for image URL assembly)
- NEXT_PUBLIC_BASE_URL — Optional: base URL used for server-side fetch calls (e.g. http://localhost:3000 or https://your-production-url). If not set, code uses '' or relative calls.

Example `.env.local`:
```
MONGODB_URI="mongodb+srv://admin:password@cluster0.abcde.mongodb.net/mainrentacars?retryWrites=true&w=majority"
JWT_SECRET="a-very-strong-random-string-here"
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="1234567890"
CLOUDINARY_API_SECRET="your_cloudinary_secret"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your_cloud_name"
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
```

Notes:
- Keep cloudinary keys secret — do not commit `.env.local`.
- Use `NEXT_PUBLIC_*` only for variables intended for client-side use (we only expose the cloud name).

---

## Admin credentials & seeding (hashed)
Provided admin credentials:
- Email: `nadeemhassan8695@gmail.com`
- Password: `sysconfig@958`

We included a developer seed endpoint to create this admin with a bcrypt-hashed password:
- POST /api/admin/seed
  - Call this once locally (or remove after running).

Example using curl (local dev):
```bash
curl -X POST http://localhost:3000/api/admin/seed
```

After running the seed, log in via the admin login page:
- Admin login page: /admin/login
- Or POST to `/api/admin/login` with JSON body:
```json
{ "email": "nadeemhassan8695@gmail.com", "password": "sysconfig@958" }
```
A successful login sets an HTTP-only cookie named `admin_token` used for admin-protected endpoints.

Important: Remove or protect `/api/admin/seed` in production. Alternatively create the admin user directly in MongoDB Atlas UI.

---

## Where to add / upload About Us team photos
Two options:

1) Cloudinary (recommended)
- Upload the image using:
  - Admin CarForm file uploader uses `/api/upload/cloudinary`.
  - Or upload in Cloudinary Dashboard directly and copy `secure_url`.
- In the About page code, team member `photo` uses direct `imageUrl` (the sample uses Cloudinary demo URLs). Edit the team array in `app/about/page.tsx` to use the `secure_url` you uploaded.
- Example:
  - Upload → receive `secure_url`, then update About page team entry:
    ```
    { name: 'Aisha Khan', role: 'Founder & CEO', photo: 'https://res.cloudinary.com/your_cloud_name/image/upload/v.../aisha.jpg', bio: '...' }
    ```

2) Local public folder (development only)
- Place person image in `public/images/team/aisha.jpg`.
- Update About page to reference `/images/team/aisha.jpg`.
- Note: In production (Vercel), static files in `public/` are deployed with the app. For portability and admin upload, Cloudinary is recommended.

---

## MongoDB Atlas — create cluster and connect
1. Create an account at https://www.mongodb.com/cloud/atlas.
2. Create a free cluster (or pay tier).
3. Create a database user with username and password.
4. In Network access, add your IP or 0.0.0.0/0 (development only) for ease.
5. Get the connection string:
   - Click "Connect" → "Connect your application" → copy the connection URI.
   - Replace `<username>`, `<password>`, and `<dbname>` in the URI.
6. Put the URI into `.env.local` as `MONGODB_URI`.

Collections:
- Using Mongoose (models included), collections are auto-created when you insert documents.
- Models used:
  - Users (admins) -> collection `users`
  - Vehicles -> collection `vehicles`
  - Reviews -> collection `reviews`
  - Bookings -> collection `bookings`
  - Contacts -> collection `contacts`

Seeding records:
- Admin seed endpoint: POST `/api/admin/seed` (runs bcrypt hashing and stores admin)
- Add vehicles:
  - Use Admin UI → Admin Dashboard → Car Management → Add New Car (upload/paste URL).
  - Or use the admin endpoint (requires admin_token cookie):
    POST `/api/admin/cars` with JSON body (example below).
- Example: creating a vehicle via curl (after admin login cookie present):
```bash
curl -X POST http://localhost:3000/api/admin/cars \
  -H "Content-Type: application/json" \
  --cookie "admin_token=YOUR_TOKEN" \
  -d '{
    "name":"Toyota Corolla 2021",
    "make":"Toyota",
    "model":"Corolla",
    "year":2021,
    "shortDescription":"Reliable compact sedan",
    "description":"Full description here...",
    "pricePerDay":45,
    "imageUrl":"https://res.cloudinary.com/.../car.jpg",
    "tags":["AC","Automatic","5 seats"],
    "fuelType":"Petrol",
    "transmission":"Automatic",
    "seats":5,
    "ac":true,
    "mileage":"12 km/l"
  }'
```

Direct MongoDB Atlas UI:
- You can also insert documents via Atlas Data Explorer (Collections → Insert Document) if you prefer to bypass API for initial seed.

---

## Running locally (development)
1. Clone repository and install dependencies:
```bash
npm install
```
2. Create `.env.local` (see examples above) and add required env variables.
3. Start dev server:
```bash
npm run dev
```
4. Visit:
- http://localhost:3000 → Splash then Home
- /home, /vehicles, /vehicles/:id, /about, /contact
- /admin/login → admin login page
- /admin/dashboard → admin panel (requires login)

Testing endpoints (examples)
- Seed admin:
```bash
curl -X POST http://localhost:3000/api/admin/seed
```
- Admin login (will set cookie if successful):
```bash
curl -i -X POST http://localhost:3000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"nadeemhassan8695@gmail.com","password":"sysconfig@958"}'
```
- Upload image to Cloudinary via the serverless upload route (multipart):
```bash
curl -X POST http://localhost:3000/api/upload/cloudinary \
  -F "file=@/path/to/photo.jpg"
```

---

## API endpoints (summary)

Public endpoints:
- GET /api/cars — list vehicles (supports page/pageSize/sort/fuelType/transmission/tags)
- GET /api/cars/[id] — get vehicle by id
- GET /api/reviews — list reviews (supports vehicleId/top)
- POST /api/reviews — submit review
- POST /api/contact — store contact messages
- GET /api/bookings?vehicleId=... — list bookings (public GET); POST /api/bookings — create booking

Admin endpoints (require `admin_token` cookie):
- POST /api/admin/login — login
- GET /api/admin/me — get current admin
- POST /api/admin/cars — create car
- PUT /api/admin/cars/[id] — update car
- DELETE /api/admin/cars/[id] — delete car
- GET /api/admin/reviews — list all reviews
- DELETE /api/admin/reviews/[id] — delete review
- GET /api/admin/bookings — list bookings
- POST /api/upload/cloudinary — upload files to Cloudinary (multipart form)

Note: There are also /api/reviews and /api/bookings routes implemented for public usage.

---

## Deploying to Vercel
1. Push your repository to GitHub (or GitLab). Ensure the default branch contains the Next.js app (with app directory).
2. In Vercel Dashboard:
   - Click "New Project" → Import your Git repository.
   - Configure project settings if necessary.
3. Environment variables to set in Vercel (Project Settings → Environment Variables):
   - MONGODB_URI — same connection string (make sure Atlas whitelist allows Vercel IP or set 0.0.0.0/0 temporarily)
   - JWT_SECRET
   - CLOUDINARY_CLOUD_NAME
   - CLOUDINARY_API_KEY
   - CLOUDINARY_API_SECRET
   - NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
   - NEXT_PUBLIC_BASE_URL — set to your production URL (e.g. https://your-app.vercel.app) or leave empty if using relative server calls
4. Build & Output Settings:
   - Framework Preset: Next.js (Vercel detects automatically)
   - Build command: (default) `next build`
   - Output directory: (default) `.next`
5. Deploy:
   - Trigger a deployment by pushing to the connected branch.
6. After deploy:
   - Use Vercel's Environment variables panel to add the variables listed above under both "Preview" and "Production" as needed.
   - Set MongoDB Atlas access to allow Vercel's network or use private network peering if required.

Security & production notes:
- Remove or secure `/api/admin/seed`.
- Use a strong unique `JWT_SECRET`.
- Restrict MongoDB Atlas network access properly (Whitelist Vercel IPs or set up VPC peering for production).
- Set cookies `sameSite=strict` and consider `secure` when on HTTPS.
- Consider adding rate-limiting, input validation, and additional RBAC checks for admin routes.

---

## How Mongoose creates collections (a short explanation)
- Mongoose model definitions (e.g., `models/Vehicle.ts`) define schemas and model names.
- Collections are created automatically when you insert the first document for a model.
- If you want to create collections manually, use MongoDB Atlas → Collections → Create Collection. But it's not necessary—Mongoose will create them on write.

Collections used:
- users (admins)
- vehicles
- reviews
- bookings
- contacts

---

## Where to add images that will show in About Us
- Preferred: Upload to Cloudinary (via admin upload or Cloudinary dashboard) and set the `photo` URL in `app/about/page.tsx` (the About page includes a `team` array). Example:
  - After upload you'll receive `secure_url` → use that URL in About page team member entry.
- Alternative (dev): place the image under `public/images/team/` and change the About team `photo` path to `/images/team/<filename>.jpg`.

---

## Troubleshooting / common tasks

Seed admin not working:
- Ensure MONGODB_URI is set and `npm run dev` restarted after `.env.local` changes.
- Call `/api/admin/seed` once; check Atlas Data Explorer for `users` collection.

Images not showing:
- Ensure `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` set and `imageUrl` is a full `https://res.cloudinary.com/...` secure URL.
- Ensure `next.config.js` allows images from `res.cloudinary.com` (already included).

Admin endpoints return 401:
- Ensure `admin_token` cookie is present after login.
- Use the admin login page to log in through browser (cookie set automatically).
- For API testing with curl, capture login cookie or manually obtain admin token and set cookie header.

---

## Example workflow to fully test after deploy
1. Deploy to Vercel with env vars set.
2. POST `/api/admin/seed` once (if you didn't create admin via Atlas UI).
3. Visit `/admin/login` and sign in.
4. Add new vehicle in Admin → Car Management (upload image).
5. Visit `/vehicles` to view the vehicle and test filters.
6. Click Details → add review, make a booking.
7. Visit `/admin/dashboard/bookings` to see booking and change status.
8. Visit `/contact` and submit contact form; check Atlas `contacts` collection.

---

If you want, I can:
- Provide a small seed script that inserts sample vehicles and reviews into your MongoDB Atlas DB (so you immediately see entries).
- Remove the dev `/api/admin/seed` endpoint and replace with a one-time script or guarded route.
- Add booking overlap rejection logic so bookings that overlap existing `confirmed` or `pending` bookings are rejected.

If you’d like the seed script or me to push these files to a GitHub repo or create a Vercel deployment for you, provide the repo or grant details and I’ll proceed.
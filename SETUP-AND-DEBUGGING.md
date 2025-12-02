# Setup, Credentials, and Debugging Guide (specific to the credentials you posted)

Below I explain where the missing pieces come from, how to complete the .env, and how to fix common runtime errors you might see. Follow these steps carefully.

---

## 1) About the credentials you posted
You gave:
- Cloudinary:
  - API Key: 736967178234964
  - API Secret: svQzjkNyxJFcNIzqgaVBaUyqmHE
  - Cloud name (from your example): dfifdk8if
  - CLOUDINARY_URL template: cloudinary://<api_key>:<api_secret>@dfifdk8if
- MongoDB:
  - Database name: mianrentacardb
  - Provided URLs (no username/password included):
    - mongodb://atlas-sql-69060f659d27891c523660ca-4f5fgd.a.query.mongodb.net/mianrentacardb?ssl=true&authSource=admin
    - Note: This URL is incomplete for Mongoose because it lacks user credentials and also is not the recommended SRV (mongodb+srv) format.

What you still need / should verify:
1. A MongoDB Atlas database user (username + password). The connection string must include credentials.
2. Confirm the correct cluster hostname. The "atlas-sql-..." host in your URL looks like a Data API or Atlas SQL gateway host — for standard Mongoose connections you normally use the cluster's MongoDB connection string (mongodb+srv://...).
3. Ensure your Atlas network access allows connections from your dev machine and from Vercel (set IP whitelist or allow access from anywhere 0.0.0.0/0 for quick testing — for production restrict it).

---

## 2) How to create a MongoDB user & get correct connection string
1. Sign into MongoDB Atlas, open your project and cluster.
2. In the left sidebar:
   - Security → Database Access → Add New Database User
     - Create a username (e.g. dbUser) and password. Save them.
   - Network Access → Add IP Address
     - Add your local IP, or 0.0.0.0/0 for quick testing.
3. Click "Connect" on your cluster → "Connect your application" → copy the connection string. It will look like:
   mongodb+srv://<username>:<password>@cluster0.abcd.mongodb.net/mianrentacardb?retryWrites=true&w=majority
4. Paste that string into MONGODB_URI in `.env.local` and replace `<username>` and `<password>`.

Important: if Atlas gives you a different host name than "cluster0..." use that host. Use the SRV URI (mongodb+srv://) unless explicitly directed otherwise.

---

## 3) Confirm Cloudinary config
You already have API key/secret and cloud name. In `.env.local` we included:
- CLOUDINARY_API_KEY
- CLOUDINARY_API_SECRET
- CLOUDINARY_CLOUD_NAME
- NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
- CLOUDINARY_URL (optional but some libs detect it)

lib/cloudinary.ts in the code uses:
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})

So make sure those names match the .env keys above. They do in the provided .env.local.

---

## 4) Create .env.local (you already have the template)
- Copy the `.env.local` file content I gave earlier to the project root.
- Replace MONGODB_URI placeholder with the full connection string from Atlas (including username/password).
- Replace JWT_SECRET with a secure random string.

---

## 5) How to upload About Us team photos
Preferred: Cloudinary
- Use the Cloudinary dashboard to upload images or the admin CarForm upload UI which posts to `/api/upload/cloudinary`.
- After upload you will receive `secure_url`. Edit `app/about/page.tsx` and replace the `photo` URL for the team member(s) with the `secure_url`.

Alternative: public folder (dev only)
- Put files under `public/images/team/` and reference `/images/team/<file.jpg>` in About page.

---

## 6) How to seed admin user and initial data
1. Start dev server (see next section).
2. Create admin (dev-only):
   - POST `/api/admin/seed` (this endpoint will create the admin account with the email and password you provided and hash the password).
   - Example:
     curl -X POST http://localhost:3000/api/admin/seed
3. Login at `/admin/login` using:
   - email: nadeemhassan8695@gmail.com
   - password: sysconfig@958

Add vehicles:
- Use Admin → Car Management UI to upload images and save vehicles.
- Or after login you can POST `/api/admin/cars` with JSON.

---

## 7) How to run locally (quick)
1. Node: ensure node 18+ is installed.
2. Install:
   npm install
3. Start:
   npm run dev
4. If you get errors, read them — common root causes and fixes are below.

---

## 8) Common errors you may face and how to fix them

A. Error: "Please define the MONGODB_URI environment variable"
- Cause: .env.local not found or not loaded, or MONGODB_URI not set.
- Fix: Create `.env.local` with MONGODB_URI and restart dev server.

B. Error: Mongoose connection failing with authentication or host not found
- Cause: Connection string missing username/password, or wrong host, or IP not whitelisted.
- Fix:
  - Ensure you used the connection string from Atlas including username and password.
  - Whitelist your IP in Atlas (Network Access).
  - Use mongodb+srv:// format as provided by Atlas.
  - Example:
    mongodb+srv://dbUser:dbPassword@cluster0.xxxxx.mongodb.net/mianrentacardb?retryWrites=true&w=majority

C. Cloudinary upload errors (500 or auth failure)
- Cause: CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET or CLOUDINARY_CLOUD_NAME incorrect/missing.
- Fix: Verify these env variables, then restart server. You can also test credentials with Cloudinary's admin UI or a small Node script:
  - cloudinary.v2.uploader.upload('https://example.com/image.jpg', callback)

D. Admin login returns 401 / “Invalid credentials”
- Cause: Admin not seeded, wrong password, or user not in DB.
- Fix: Run POST `/api/admin/seed` to seed admin (dev-only) and then log in.

E. Admin endpoints return 401 even after login (cookie not being set)
- Cause:
  - HTTP-only cookie not sent due to cross-site request or domain mismatch.
  - Using curl without saving cookies.
- Fix:
  - When testing in browser, login via the admin login form to set httpOnly cookie.
  - For API testing with curl, check the Set-Cookie header returned by login and send it in subsequent requests.
  - Ensure NEXT_PUBLIC_BASE_URL is correct if server-side code uses absolute URLs.

F. Next.js build errors around App Router or file not found
- Cause: Incorrect file placement or typos in import paths.
- Fix: Ensure the app/ directory structure matches the files provided. If you merged code, check relative paths (e.g., lib imports).

G. Images not loading in <img> or next/image
- If using next/image, ensure next.config.js allows res.cloudinary.com as a domain. The scaffold already includes:
  images: { domains: ["res.cloudinary.com"] }
- If you use direct <img>, ensure imageUrl is a full https://res.cloudinary.com/... URL.

H. "ReferenceError: window is not defined" on server
- Cause: using client-only constructs inside a Server Component.
- Fix: Use 'use client' at top of client components; keep server-side code server components.

---

## 9) How to deploy to Vercel (reminder)
- Push to GitHub.
- In Vercel, create a new project and set environment variables (the same keys from `.env.local`).
- Make sure to add:
  - MONGODB_URI
  - JWT_SECRET
  - CLOUDINARY_API_KEY
  - CLOUDINARY_API_SECRET
  - CLOUDINARY_CLOUD_NAME
  - NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  - NEXT_PUBLIC_BASE_URL (set to https://your-vercel-app.vercel.app)
- After deployment, remove the dev /api/admin/seed endpoint or restrict it (do not leave it public).

---

## 10) If you are seeing specific errors now
Tell me the exact error message and the stack trace from your terminal/browser console. With the exact error I will identify the minimal change to fix it (e.g., a missing env key, a bad import path, or a runtime mismatch).

---

## 11) Quick test checklist (after filling `.env.local`)
1. npm install
2. npm run dev
3. Check console for server start (Next dev server listens on :3000)
4. Visit http://localhost:3000 → splash → redirected to /home
5. POST /api/admin/seed (once)
6. /admin/login → sign in
7. /admin/dashboard → add a car (upload image)
8. /vehicles → should show the car
9. /vehicles/:id → booking, reviews
10. /contact → submit message (check MongoDB Atlas collections)

---

If you paste the exact error messages you currently see (terminal output or browser console), I will give precise fixes and updated files if required.
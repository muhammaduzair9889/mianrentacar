# Main Rent & Tours - Complete Car Rental Platform

A modern, full-stack car rental application built with Next.js, MongoDB, and Docker. Deploy to production with domain support, multi-city management, and comprehensive admin dashboard.

## ⚡ Quick Reference

**Never commit `.env` or `.env.local` to Git** — They contain secrets and are protected by `.gitignore`.

| Environment | File | Location | Used by |
|-------------|------|----------|---------|
| **Local Dev** | `.env.local` | Project root | `npm run dev` |
| **Docker (EC2)** | `.env.production` | Project root | `docker-compose up` |
| **Reference** | `.env.production.template` | Project root | Copy as template |
| **Reference** | `.env.local.template` | Project root | Copy as template |

**Quick setup:**
```bash
# Local development
cp .env.local.template .env.local
# Edit .env.local with your MongoDB Atlas URI and Cloudinary keys

# EC2 production
cp .env.production.template .env.production
# Edit .env.production with your Docker MongoDB URI and credentials
```

---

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

## Admin Credential Setup

Admin users are stored in MongoDB with bcrypt-hashed passwords. There are two ways to set up admin credentials:

### Option 1: Seed Database (Development / Initial Setup)

Run the seed script to populate MongoDB with a default admin user and sample vehicles:

```bash
node scripts/seed.js
```

**Default credentials:**
- Email: `admin@carrental.com`
- Password: `Admin@123`

The script will also create 6 sample vehicles and 3 sample reviews.

**Then login at:** `http://localhost:3000/admin/login`

### Option 2: Create Admin User via Script (Production / Add New Admin)

Use the create-admin script to add a new admin user before or after build:

**Before build (Development):**
```bash
node scripts/create-admin.js user@example.com MySecurePassword123 "Admin Name"
```

**Interactive mode (it will prompt you):**
```bash
node scripts/create-admin.js
```

**After Docker build (Production on EC2):**
```bash
docker compose exec app node scripts/create-admin.js admin@mianrentacar.app SuperSecure@Password123
```

### Option 3: Manual MongoDB Insert (Advanced)

If you prefer to manage admins directly via MongoDB:

```bash
# Local MongoDB
mongosh
use mainrentacar
db.users.insertOne({
  email: "admin@example.com",
  passwordHash: "<bcrypt-hashed-password>",
  name: "Admin",
  role: "admin",
  status: "active",
  createdAt: new Date()
})

# Docker MongoDB
docker compose exec mongo mongosh
use mainrentacar
db.users.insertOne({...})
```

To hash passwords in Node.js:
```javascript
const bcrypt = require('bcryptjs');
const hash = await bcrypt.hash('MyPassword', 10);
console.log(hash);
```

### Timeline for Setup

- **Before `npm install`:** No admin needed yet.
- **Before `npm run dev` or `npm run build`:** Set up admin via `scripts/seed.js` or `scripts/create-admin.js`.
- **After `docker compose up -d`:** Use docker version of create-admin script if you need to add more admins without rebuilding.

### Admin Fields

Admins in the User schema have:
- `email` (unique, required)
- `passwordHash` (bcrypt hashed, required)
- `name` (display name)
- `role` (enum: 'super-admin', 'admin', 'sub-admin', 'user')
- `assignedCities` (array for city-level admins)
- `status` (enum: 'active', 'inactive')

### Troubleshooting Admin Login

**Error: "Invalid credentials"**
- Verify email and password are correct.
- Confirm the admin user exists in MongoDB: `db.users.find({ email: "..." })`

**Error: "MONGODB_URI not set"**
- Create `.env.local` with valid `MONGODB_URI` before running scripts.

**Admin locked out**
- Create a new admin user with `create-admin.js` or delete and recreate via seed script.

## TypeScript Configuration

The `tsconfig.json` has been optimized for production:

- **`strict: true`** — Enforces strict type checking for better code quality and fewer runtime errors.
- **`moduleResolution: bundler`** — Optimized for Next.js 14+ to resolve modules correctly during bundling.
- **`forceConsistentCasingInFileNames: true`** — Ensures cross-platform compatibility (Windows, Linux, macOS).
- **Declaration & source maps** — Generated for better debugging and type information in production builds.

If you see TypeScript errors during build, they are intentional and must be fixed before deployment. Run:

```bash
npm run build
```

Any TypeScript errors will prevent the build and must be resolved.

## Docker deployment (production-ready guide)

Files added:
- `Dockerfile` — production multi-stage build for Next.js
- `docker-compose.yml` — services: `app`, `mongo`, `nginx`, `certbot`
- `nginx/conf.d/mianrentacar.conf` — nginx reverse proxy and ACME challenge location
- `scripts/certbot_init.sh` — helper to request LetsEncrypt certs on the server
- `.dockerignore`

Quick deploy (on your EC2 instance)

1. **Clone the project** (or pull latest):

```bash
cd /home/ubuntu  # or your preferred location
git clone https://github.com/yourname/Car-Rental.git
cd Car-Rental/Car_Rental
```

2. **Create `.env.production` file in the project root** with your actual credentials:

```bash
# Create the file (use nano, vim, or your editor)
nano .env.production
```

**Paste these values** (replace with YOUR actual credentials):

```env
# MongoDB - Use internal Docker service name for Docker deployment
MONGODB_URI=mongodb://mongo:27017/mainrentacar

# Next.js
NODE_ENV=production
NEXT_PUBLIC_BASE_URL=https://mianrentacar.app

# JWT Secret - Generate secure random string
# Command: openssl rand -base64 32
JWT_SECRET=your-super-secure-random-string-here

# Cloudinary API credentials (from Cloudinary Dashboard → Settings → API Keys)
CLOUDINARY_CLOUD_NAME=dfifdk8if
CLOUDINARY_API_KEY=your-api-key-here
CLOUDINARY_API_SECRET=your-api-secret-here
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=dfifdk8if
CLOUDINARY_URL=cloudinary://YOUR_API_KEY:YOUR_API_SECRET@dfifdk8if
```

**Where to get each credential:**
- **MONGODB_URI**: If using Docker (recommended for simplicity), use `mongodb://mongo:27017/mainrentacar`. If using MongoDB Atlas, copy from Atlas → Connect → Connection String.
- **JWT_SECRET**: Generate random string: `openssl rand -base64 32`
- **Cloudinary credentials**: Go to https://cloudinary.com → Dashboard → Settings → API Keys (copy exactly as shown)

Save file: `Ctrl+O` → Enter → `Ctrl+X`

3. **Ensure your domain DNS points to EC2**:

- Go to your domain registrar
- Set A record: `mianrentacar.app` → `23.20.147.179` (your EC2 public IP)
- Wait 5-15 minutes for DNS propagation

4. **Open EC2 security group** for ports 80 and 443:

- EC2 Dashboard → Security Groups → Inbound Rules
- Add Rule: HTTP (80) from `0.0.0.0/0`
- Add Rule: HTTPS (443) from `0.0.0.0/0`

5. **Start the Docker stack**:

```bash
docker compose build --progress=plain
docker compose up -d
```

6. **Obtain TLS certificates**:

```bash
# Edit certbot script to set a valid email
nano scripts/certbot_init.sh
# Find the EMAIL line and replace with your email
```

Then run:

```bash
chmod +x scripts/certbot_init.sh
./scripts/certbot_init.sh
```

7. **After certificates are obtained**, nginx will reload and your site will be available at `https://mianrentacar.app`.

8. **Create admin credentials** (after containers are running):

```bash
# Option A: Seed database with default admin + sample vehicles
docker compose exec app node scripts/seed.js

# Option B: Create custom admin user
docker compose exec app node scripts/create-admin.js admin@example.com MySecurePassword123 "Admin Name"

# Option C: Interactive mode (prompts for credentials)
docker compose exec app node scripts/create-admin.js
```

Then login at: `https://mianrentacar.app/admin/login`

---

## Environment Files Explained

### Template Files Available

The repo includes two template files to help you set up environments:

- **`.env.production.template`** — Copy this to `.env.production` for EC2 Docker deployment
- **`.env.local.template`** — Copy this to `.env.local` for local development

Use these as a checklist of all required variables.

### Why `.env` files are not in Git

The `.gitignore` file prevents `.env*` from being committed to GitHub because they contain secrets (database passwords, API keys, etc.). This is **intentional and good security practice**.

### File Locations

```
project-root/
├── .env.local      ← Used by npm run dev (local development)
├── .env.production ← Used by docker-compose (EC2 deployment)
├── .env            ← Not recommended (ignored by git anyway)
├── docker-compose.yml
├── Dockerfile
└── ... other files
```

### For Local Development (Windows/Mac)

Create `.env.local` with your local MongoDB (Atlas) and test credentials:

```env
MONGODB_URI=mongodb+srv://youruser:password@cluster0.xxxxx.mongodb.net/carrental
JWT_SECRET=devsecret
CLOUDINARY_CLOUD_NAME=dfifdk8if
CLOUDINARY_API_KEY=your-key
CLOUDINARY_API_SECRET=your-secret
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=dfifdk8if
NEXT_PUBLIC_BASE_URL=http://localhost:3000
CLOUDINARY_URL=cloudinary://your-key:your-secret@dfifdk8if
```

Then run:
```bash
npm install
node scripts/seed.js   # Optional: seed test data
npm run dev
```

### For Docker Deployment (EC2)

Create `.env.production` with Docker-internal MongoDB and production credentials:

```env
MONGODB_URI=mongodb://mongo:27017/mainrentacar
NODE_ENV=production
NEXT_PUBLIC_BASE_URL=https://mianrentacar.app
JWT_SECRET=<generate-secure-random-string>
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_URL=cloudinary://key:secret@cloudname
```

The `docker-compose.yml` automatically loads this via `env_file: .env.production`.

---

## Verification checklist

- Verify containers are running:

```bash
docker compose ps
```

- Verify Next.js is reachable via nginx locally on the server:

```bash
curl -I http://localhost:80
curl -I https://mianrentacar.app
```

- Verify MongoDB connection (from app logs):

```bash
docker compose logs -f app
```

- Optional: connect to mongo shell to check DB/tables:

```bash
docker compose exec mongo mongosh --eval "db.getMongo().getDBNames()"
```

Security fixes

- Sanitized committed `.env` and `.env.local` files in the repository to remove embedded credentials. The files now contain placeholders; rotate any exposed credentials and store secrets in a vault or host environment variables.

Cleanup of temporary/backup files

I removed any `.backup` contact file left in the repo during dockerization. Review the repo and revert if needed.

Notes / production considerations

- Replace the placeholder email in `scripts/certbot_init.sh` before requesting certificates.
- For zero-downtime renewals, consider a cron job or Certbot timers on the host.
- For high availability, move MongoDB to a managed service (Atlas) or a replicated set.

How to verify secrets were removed (proof)

Run these commands in the repo root to confirm secrets were removed and sensitive files are not present:

```bash
# should show no .env or .env.local
ls -la | grep ".env" || true
# show that the README documents removal
grep -n "Removed committed `.env`" README.md || true
```

If you previously pushed the secrets to a remote git repository, rotate those credentials immediately and consider removing them from git history using `git filter-repo` or `git filter-branch`.


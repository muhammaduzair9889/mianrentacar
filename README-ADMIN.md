```md
Admin panel / Cloudinary upload usage (dev notes)

1. Create admin account (dev):
   - POST /api/admin/seed
   - This creates admin email: nadeemhassan8695@gmail.com with password sysconfig@958 (hashed).
   - After running once, remove or secure this endpoint.

2. Login:
   - POST /api/admin/login with { email, password }.
   - On success, httpOnly cookie "admin_token" is set and you are logged in.

3. Admin Dashboard:
   - Visit /admin/dashboard
   - Car management: add, edit, delete, upload images (uploads to Cloudinary via /api/upload/cloudinary).
   - Reviews management: view and delete reviews
   - Bookings management: list bookings and update status

4. Cloudinary:
   - Ensure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET are present in env.

5. Important:
   - Seed endpoint is dev-only. Delete it in production.
```
# Quick Setup Guide

## Prerequisites Checklist

- [ ] Node.js v18+ installed
- [ ] PostgreSQL database (Neon recommended)
- [ ] Gmail account for email notifications
- [ ] Razorpay account (optional)

## Step-by-Step Setup

### 1. Clone Repository

```bash
git clone <your-repo-url>
cd garage-management-system
```

### 2. Database Setup (Neon)

1. Go to https://neon.tech and create account
2. Create new project: "garage-management"
3. Copy connection string (looks like: `postgresql://user:pass@host/db?sslmode=require`)
4. Keep this for next step

### 3. Email Setup (Gmail)

1. Go to https://myaccount.google.com/security
2. Enable 2-Factor Authentication
3. Go to https://myaccount.google.com/apppasswords
4. Generate app password for "Mail"
5. Save the 16-character password

### 4. Backend Configuration

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:
```env
DATABASE_URL="<your-neon-connection-string>"
EMAIL_USER=<your-gmail-address>
EMAIL_PASSWORD=<your-16-char-app-password>
ADMIN_EMAIL=<your-email-for-alerts>
```

### 5. Database Migration

```bash
cd backend
npm run prisma:generate
npm run prisma:migrate
```

You should see: "Your database is now in sync with your schema."

### 6. Start Backend

```bash
cd backend
npm run dev
```

You should see: "Server running on port 5000"

Test it: Open http://localhost:5000/health in browser

### 7. Frontend Configuration

```bash
cd .. # back to project root
npm install
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 8. Start Frontend

```bash
npm run dev
```

You should see: "Local: http://localhost:5173"

### 9. Initial Data Setup

1. Open http://localhost:5173/admin
2. Click "Floors" tab
3. Add floors:
   - Floor 0: "Ground Floor"
   - Floor 1: "First Floor"
   - Floor 2: "Second Floor"
   - Floor 3: "Third Floor"

4. Click "Slots" tab
5. Add some slots for each floor:
   - Example: Slot "A1", Ground Floor, Two Wheeler, Non-Reserved
   - Example: Slot "A2", Ground Floor, Four Wheeler, Reserved (add reservation details)

### 10. Test the System

**Test User Portal:**
1. Go to http://localhost:5173
2. Try parking a vehicle
3. Check your email for confirmation
4. Search for the vehicle
5. View available slots

**Test Admin Portal:**
1. Go to http://localhost:5173/admin
2. View dashboard stats
3. Try exiting a vehicle from "Parkings" tab
4. Record a cash payment

## Optional: Razorpay Setup

1. Go to https://razorpay.com and create account
2. Switch to "Test Mode"
3. Go to Settings > API Keys
4. Copy "Key ID" and "Key Secret"
5. Add to `backend/.env`:
```env
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=xxxxx
```
6. Restart backend server

## Troubleshooting

### "Cannot connect to database"
- Check DATABASE_URL format
- Verify database is accessible
- Run `npm run prisma:generate`

### "Failed to send email"
- Verify Gmail app password is correct
- Check 2FA is enabled
- Try different EMAIL_PORT (465 for SSL)

### "CORS error"
- Verify FRONTEND_URL in backend .env
- Check backend is running on port 5000

### "Module not found"
- Run `npm install` in both root and backend
- Delete node_modules and package-lock.json, reinstall

## Verification Checklist

- [ ] Backend health check responds: http://localhost:5000/health
- [ ] Frontend loads: http://localhost:5173
- [ ] Can create floors in admin
- [ ] Can create slots in admin
- [ ] Can park vehicle as user
- [ ] Receive parking confirmation email
- [ ] Can search vehicle
- [ ] Dashboard shows stats
- [ ] Can exit vehicle
- [ ] Receive exit confirmation email

## Next Steps

- Customize email templates in `backend/src/services/emailService.ts`
- Adjust pricing in `backend/src/utils/pricing.ts`
- Add more floors and slots
- Test reservation system
- Configure payment gateway for production

## Production Deployment

See main README.md for deployment instructions to:
- Backend: Railway/Render/Heroku
- Frontend: Vercel/Netlify
- Database: Neon (already set up)

## Getting Help

- Check logs in terminal for error messages
- Use Prisma Studio to view database: `cd backend && npm run prisma:studio`
- Review API responses in browser Network tab
- Open GitHub issue if problem persists

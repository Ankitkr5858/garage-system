# Garage Management System

A comprehensive full-stack parking garage management system with slot reservation, payment processing, and email notifications.

## Overview

This system manages a 4-storey parking garage with support for 2-wheelers and 4-wheelers. It includes reserved and non-reserved (public) slots, with complete CRUD operations, email notifications, and payment integration.

## Features

### Core Features
- **Slot Management**: Create, update, and manage parking slots across multiple floors
- **Vehicle Tracking**: Register and track vehicles with complete parking history
- **Reservation System**: Reserve specific slots for designated users via email
- **Parking Operations**: Park and exit vehicles with automatic fee calculation
- **Email Notifications**: Automated emails for parking confirmations, reservations, and violations
- **Payment Integration**: Razorpay integration for digital payments + cash payment support
- **Admin Dashboard**: Comprehensive admin interface with real-time statistics
- **User Portal**: Easy-to-use interface for parking and vehicle search

### Business Logic
- **Dynamic Slot Allocation**: Automatically shows available slots based on vehicle type
- **Violation Detection**: Alerts admin when non-reserved users park in reserved slots
- **Automatic Pricing**: Calculates parking fees based on duration (first hour + hourly rate)
- **Parking History**: Complete audit trail of all parking sessions

## Tech Stack

### Backend
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Email**: Nodemailer
- **Payment**: Razorpay (optional)
- **Security**: Helmet, CORS
- **Utilities**: Compression, Morgan (logging)

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: React Router DOM
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Build Tool**: Vite

## Project Structure

```
project/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema
│   ├── src/
│   │   ├── config/                # Configuration files
│   │   ├── controllers/           # Route controllers
│   │   ├── services/              # Business logic services
│   │   ├── routes/                # API routes
│   │   ├── middleware/            # Express middleware
│   │   ├── types/                 # TypeScript types
│   │   ├── utils/                 # Utility functions
│   │   └── index.ts               # Server entry point
│   └── package.json
├── src/                           # Frontend source
│   ├── components/
│   │   ├── admin/                 # Admin components
│   │   ├── user/                  # User components
│   │   └── common/                # Shared components
│   ├── pages/                     # Page components
│   ├── services/                  # API services
│   ├── types/                     # TypeScript types
│   └── App.tsx
└── package.json
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database (Neon recommended)
- Email service credentials (Gmail recommended)
- Razorpay account (optional, for payments)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
Create a `.env` file in the backend directory:
```env
# Database
DATABASE_URL="postgresql://username:password@host:5432/garage_management?sslmode=require"

# Server
PORT=5000
NODE_ENV=development

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=Garage Management <noreply@garagemanagement.com>
ADMIN_EMAIL=admin@garagemanagement.com

# Razorpay (Optional)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

4. Generate Prisma client:
```bash
npm run prisma:generate
```

5. Run database migrations:
```bash
npm run prisma:migrate
```

6. Start development server:
```bash
npm run dev
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Install dependencies (from project root):
```bash
npm install
```

2. Configure environment variables:
Create a `.env` file in the project root:
```env
VITE_API_URL=http://localhost:5000/api
```

3. Start development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## Database Schema

### Tables

**floors**
- Stores garage floor information
- Tracks total, available, and occupied slots per floor

**slots**
- Individual parking slots
- Supports reservation with email-based access control
- Tracks vehicle type compatibility (2-wheeler/4-wheeler)

**vehicles**
- Registered vehicles in the system
- Stores owner information for notifications

**parkings**
- Active and historical parking sessions
- Tracks entry/exit times, duration, and fees
- Flags violations (non-reserved users in reserved slots)

**payments**
- Payment records for parking sessions
- Supports both Razorpay and cash payments

**settings**
- System configuration key-value store

## API Endpoints

### Floors
- `GET /api/floors` - List all floors
- `GET /api/floors/:id` - Get floor details
- `POST /api/floors` - Create floor
- `PUT /api/floors/:id` - Update floor
- `DELETE /api/floors/:id` - Delete floor

### Slots
- `GET /api/slots` - List all slots (with filters)
- `GET /api/slots/available` - Get available slots
- `GET /api/slots/:id` - Get slot details
- `POST /api/slots` - Create slot
- `PUT /api/slots/:id` - Update slot
- `DELETE /api/slots/:id` - Delete slot

### Vehicles
- `GET /api/vehicles` - List vehicles (with search)
- `GET /api/vehicles/:id` - Get vehicle details
- `GET /api/vehicles/registration/:registrationNo` - Search by registration
- `POST /api/vehicles` - Register vehicle
- `PUT /api/vehicles/:id` - Update vehicle
- `DELETE /api/vehicles/:id` - Delete vehicle

### Parkings
- `GET /api/parkings` - List parking sessions
- `GET /api/parkings/stats/dashboard` - Dashboard statistics
- `GET /api/parkings/:id` - Get parking details
- `POST /api/parkings/park` - Park vehicle
- `POST /api/parkings/:id/exit` - Exit vehicle
- `POST /api/parkings/payment/order` - Create Razorpay order
- `POST /api/parkings/payment/verify` - Verify Razorpay payment
- `POST /api/parkings/payment/cash` - Record cash payment

## Email Notifications

### Automated Emails
1. **Parking Confirmation**: Sent when vehicle is parked
2. **Reservation Confirmation**: Sent when slot is reserved
3. **Violation Alert**: Sent to admin when unauthorized parking in reserved slot
4. **Exit Confirmation**: Sent with payment summary on exit

### Email Configuration
Use Gmail with app-specific password:
1. Enable 2FA on your Google account
2. Generate app password at: https://myaccount.google.com/apppasswords
3. Use generated password in EMAIL_PASSWORD env variable

## Payment Integration

### Razorpay Setup
1. Create account at https://razorpay.com
2. Get API keys from Dashboard > Settings > API Keys
3. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env
4. Test mode keys start with `rzp_test_`

### Payment Flow
1. Vehicle exits → System calculates fee
2. Admin can create Razorpay order or record cash payment
3. For Razorpay: Frontend handles payment UI → Backend verifies
4. Payment status tracked in database

## Pricing Logic

### Fee Structure
**Two Wheelers:**
- First hour: ₹20
- Additional hours: ₹10/hour

**Four Wheelers:**
- First hour: ₹40
- Additional hours: ₹20/hour

Duration is rounded up to the nearest hour.

## Usage Guide

### Admin Operations

**Add Floors:**
1. Go to Admin → Floors tab
2. Click "Add Floor"
3. Enter floor number and name

**Create Slots:**
1. Go to Admin → Slots tab
2. Click "Add Slot"
3. Select floor, vehicle type, and slot type
4. For reserved slots, add reservation details

**Manage Parkings:**
1. Go to Admin → Parkings tab
2. View active/completed parkings
3. Process vehicle exits
4. Record payments

### User Operations

**Park Vehicle:**
1. Enter vehicle details
2. Select available slot
3. Submit form
4. Receive confirmation email

**Search Vehicle:**
1. Enter registration number
2. View current location and parking history

**View Available Slots:**
1. Filter by vehicle type
2. See all available slots by floor

## Design Decisions

### Architecture
- **Monorepo Structure**: Backend and frontend in same repository for easy development
- **TypeScript**: Type safety across full stack
- **Prisma ORM**: Type-safe database access with excellent DX
- **RESTful API**: Standard HTTP methods for clear, predictable endpoints

### Security
- Helmet middleware for security headers
- CORS configured for specific origins
- Input validation on all endpoints
- Secure password handling for email

### Scalability
- Indexed database queries for performance
- Efficient slot availability queries
- Pagination-ready endpoints
- Stateless API design

### User Experience
- Responsive design for all devices
- Real-time availability updates
- Clear error messages
- Automatic email confirmations
- Intuitive admin dashboard

## Development

### Running Tests
```bash
# Backend
cd backend
npm run test

# Frontend
npm run test
```

### Building for Production
```bash
# Backend
cd backend
npm run build

# Frontend
npm run build
```

### Database Management
```bash
# View database in browser
cd backend
npm run prisma:studio

# Create new migration
npm run prisma:migrate

# Reset database
npx prisma migrate reset
```

## Deployment

### Backend Deployment (Railway/Render/Heroku)
1. Push code to GitHub
2. Connect repository to platform
3. Set environment variables
4. Deploy

### Frontend Deployment (Vercel/Netlify)
1. Push code to GitHub
2. Connect repository
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Add environment variables
6. Deploy

### Database Deployment (Neon)
1. Create database at https://neon.tech
2. Copy connection string
3. Update DATABASE_URL in backend .env

## Troubleshooting

### Email Issues
- Check Gmail app password is correct
- Ensure 2FA is enabled on Google account
- Verify EMAIL_HOST and EMAIL_PORT settings

### Database Connection
- Verify DATABASE_URL format
- Check SSL mode for production databases
- Run `prisma:generate` after schema changes

### CORS Errors
- Verify FRONTEND_URL in backend .env
- Check CORS configuration in backend/src/index.ts

## Future Enhancements

- Real-time slot availability with WebSockets
- Mobile app with React Native
- QR code for vehicle entry/exit
- Automated barrier control integration
- Advanced analytics and reporting
- Multi-language support
- SMS notifications
- Subscription-based reserved parking

## License

MIT

## Author

Garage Management System - Full Stack Solution

## Support

For issues and questions, please open an issue on GitHub.

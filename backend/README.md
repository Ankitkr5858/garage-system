# Garage Management System - Backend

Express.js + TypeScript + Prisma + PostgreSQL backend for parking garage management.

## Quick Start

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your credentials

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Start development server
npm run dev
```

## Environment Variables

Required variables in `.env`:

```env
DATABASE_URL="postgresql://..."
PORT=5000
NODE_ENV=development
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM="Garage Management <noreply@example.com>"
ADMIN_EMAIL=admin@example.com
RAZORPAY_KEY_ID=rzp_test_xxx (optional)
RAZORPAY_KEY_SECRET=xxx (optional)
FRONTEND_URL=http://localhost:5173
```

## API Documentation

Base URL: `http://localhost:5000/api`

### Response Format

All endpoints return:
```json
{
  "success": boolean,
  "message": string,
  "data": any | null,
  "error": string | null
}
```

### Authentication

Currently no authentication. Future enhancement: JWT-based auth.

## Database Schema

See `prisma/schema.prisma` for complete schema.

Key models:
- Floor: Garage floors
- Slot: Parking slots
- Vehicle: Registered vehicles
- Parking: Parking sessions
- Payment: Payment records

## Services

### EmailService
Handles all email notifications:
- Parking confirmation
- Reservation confirmation
- Violation alerts
- Exit confirmation with payment summary

### PaymentService
Manages Razorpay integration:
- Create payment orders
- Verify payment signatures
- Record cash payments

## Error Handling

All errors are caught and returned with appropriate status codes:
- 400: Bad Request (validation errors)
- 404: Not Found
- 500: Internal Server Error

## Logging

Development: All SQL queries logged
Production: Only errors logged

## Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Compile TypeScript to JavaScript
npm run start        # Run production server
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run database migrations
npm run prisma:studio    # Open Prisma Studio GUI
```

## Testing

Test endpoints with:
- Postman collection (import from /docs)
- cURL commands
- REST Client extension

Example:
```bash
curl http://localhost:5000/health
```

## Deployment

1. Build: `npm run build`
2. Set production env variables
3. Run migrations: `npm run prisma:migrate`
4. Start: `npm run start`

Recommended platforms:
- Railway
- Render
- Heroku
- AWS Elastic Beanstalk

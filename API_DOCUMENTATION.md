# API Documentation

Base URL: `http://localhost:5000/api`

## Response Format

All endpoints return JSON in this format:

```json
{
  "success": boolean,
  "message": string,
  "data": any,
  "error": string | null
}
```

## Floors API

### GET /api/floors
Get all floors with statistics.

**Response:**
```json
{
  "success": true,
  "message": "Floors retrieved successfully",
  "data": [
    {
      "id": "cm3abc123",
      "number": 0,
      "name": "Ground Floor",
      "totalSlots": 20,
      "availableSlots": 15,
      "occupiedSlots": 5,
      "createdAt": "2024-10-07T10:00:00.000Z",
      "updatedAt": "2024-10-07T10:00:00.000Z"
    }
  ]
}
```

### GET /api/floors/:id
Get specific floor details with slots.

**Response:** Floor object with slots array

### POST /api/floors
Create new floor.

**Body:**
```json
{
  "number": 1,
  "name": "First Floor"
}
```

### PUT /api/floors/:id
Update floor name.

**Body:**
```json
{
  "name": "Updated Floor Name"
}
```

### DELETE /api/floors/:id
Delete floor (only if no active parkings).

## Slots API

### GET /api/slots
Get all slots with optional filters.

**Query Parameters:**
- `floorId` (optional): Filter by floor
- `vehicleType` (optional): TWO_WHEELER | FOUR_WHEELER
- `slotType` (optional): RESERVED | NON_RESERVED
- `status` (optional): AVAILABLE | OCCUPIED | MAINTENANCE

**Example:** `GET /api/slots?vehicleType=TWO_WHEELER&status=AVAILABLE`

### GET /api/slots/available
Get available slots grouped by floor.

**Query Parameters:**
- `vehicleType` (optional): Filter by vehicle type

**Response:**
```json
{
  "success": true,
  "message": "Available slots retrieved successfully",
  "data": [
    {
      "floorNumber": 0,
      "floorName": "Ground Floor",
      "slots": [
        {
          "id": "cm3xyz789",
          "slotNumber": "A1",
          "vehicleType": "TWO_WHEELER",
          "slotType": "NON_RESERVED",
          "status": "AVAILABLE"
        }
      ]
    }
  ]
}
```

### GET /api/slots/:id
Get slot details with parking history.

### POST /api/slots
Create new slot.

**Body:**
```json
{
  "slotNumber": "A1",
  "floorId": "cm3abc123",
  "vehicleType": "TWO_WHEELER",
  "slotType": "RESERVED",
  "reservedFor": "John Doe",
  "reservedEmail": "john@example.com"
}
```

### PUT /api/slots/:id
Update slot details.

**Body:**
```json
{
  "slotType": "NON_RESERVED",
  "status": "MAINTENANCE",
  "reservedFor": null,
  "reservedEmail": null
}
```

### DELETE /api/slots/:id
Delete slot (only if no active parking).

## Vehicles API

### GET /api/vehicles
Get all vehicles with optional search.

**Query Parameters:**
- `search` (optional): Search by registration, owner name, or email
- `vehicleType` (optional): Filter by vehicle type

**Example:** `GET /api/vehicles?search=KA01`

### GET /api/vehicles/:id
Get vehicle details with complete parking history.

### GET /api/vehicles/registration/:registrationNo
Search vehicle by registration number.

**Example:** `GET /api/vehicles/registration/KA01AB1234`

**Response:**
```json
{
  "success": true,
  "message": "Vehicle retrieved successfully",
  "data": {
    "id": "cm3def456",
    "registrationNo": "KA01AB1234",
    "vehicleType": "TWO_WHEELER",
    "ownerName": "John Doe",
    "ownerEmail": "john@example.com",
    "ownerPhone": "+919876543210",
    "parkings": [
      {
        "id": "cm3park789",
        "status": "ACTIVE",
        "entryTime": "2024-10-07T10:30:00.000Z",
        "slot": {
          "slotNumber": "A1",
          "floor": {
            "name": "Ground Floor"
          }
        }
      }
    ]
  }
}
```

### POST /api/vehicles
Register new vehicle.

**Body:**
```json
{
  "registrationNo": "KA01AB1234",
  "vehicleType": "TWO_WHEELER",
  "ownerName": "John Doe",
  "ownerEmail": "john@example.com",
  "ownerPhone": "+919876543210"
}
```

### PUT /api/vehicles/:id
Update vehicle owner information.

**Body:**
```json
{
  "ownerName": "John Doe Updated",
  "ownerEmail": "john.new@example.com",
  "ownerPhone": "+919876543210"
}
```

### DELETE /api/vehicles/:id
Delete vehicle (only if no active parking).

## Parkings API

### GET /api/parkings
Get all parking records.

**Query Parameters:**
- `status` (optional): ACTIVE | COMPLETED
- `vehicleId` (optional): Filter by vehicle
- `slotId` (optional): Filter by slot

**Example:** `GET /api/parkings?status=ACTIVE`

### GET /api/parkings/stats/dashboard
Get dashboard statistics.

**Response:**
```json
{
  "success": true,
  "message": "Dashboard stats retrieved successfully",
  "data": {
    "totalSlots": 80,
    "occupiedSlots": 45,
    "availableSlots": 35,
    "activeParkings": 45,
    "todayParkings": 23,
    "todayRevenue": 1450.00,
    "totalRevenue": 45680.00
  }
}
```

### GET /api/parkings/:id
Get parking details.

### POST /api/parkings/park
Park a vehicle.

**Body:**
```json
{
  "registrationNo": "KA01AB1234",
  "vehicleType": "TWO_WHEELER",
  "ownerName": "John Doe",
  "ownerEmail": "john@example.com",
  "ownerPhone": "+919876543210",
  "slotId": "cm3xyz789"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Vehicle parked successfully",
  "data": {
    "id": "cm3park789",
    "status": "ACTIVE",
    "entryTime": "2024-10-07T10:30:00.000Z",
    "violationWarning": false
  }
}
```

**Note:** If parking in reserved slot without authorization:
- `violationWarning` will be `true`
- Admin receives email alert
- Parking is still created

### POST /api/parkings/:id/exit
Process vehicle exit and calculate fees.

**Response:**
```json
{
  "success": true,
  "message": "Vehicle exited successfully",
  "data": {
    "id": "cm3park789",
    "status": "COMPLETED",
    "entryTime": "2024-10-07T10:30:00.000Z",
    "exitTime": "2024-10-07T12:45:00.000Z",
    "durationMinutes": 135,
    "amountDue": 40
  }
}
```

### POST /api/parkings/payment/order
Create Razorpay payment order.

**Body:**
```json
{
  "parkingId": "cm3park789"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment order created successfully",
  "data": {
    "id": "order_xxxxx",
    "amount": 4000,
    "currency": "INR",
    "receipt": "parking_cm3park789"
  }
}
```

### POST /api/parkings/payment/verify
Verify Razorpay payment.

**Body:**
```json
{
  "parkingId": "cm3park789",
  "razorpayOrderId": "order_xxxxx",
  "razorpayPaymentId": "pay_xxxxx",
  "razorpaySignature": "signature_xxxxx"
}
```

### POST /api/parkings/payment/cash
Record cash payment.

**Body:**
```json
{
  "parkingId": "cm3park789"
}
```

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Vehicle is already parked"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Vehicle not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Failed to park vehicle",
  "error": "Detailed error message"
}
```

## Email Notifications

The system automatically sends emails for:

1. **Vehicle Parked**: Sent to vehicle owner
2. **Slot Reserved**: Sent to reservation holder
3. **Violation Alert**: Sent to admin
4. **Vehicle Exited**: Sent to vehicle owner with payment details

## Rate Limiting

Currently no rate limiting. Recommended for production:
- 100 requests per 15 minutes per IP
- Use express-rate-limit package

## Authentication

Currently no authentication. Recommended additions:
- JWT-based authentication
- Admin role verification
- API key for integrations

## Testing with cURL

### Park a vehicle:
```bash
curl -X POST http://localhost:5000/api/parkings/park \
  -H "Content-Type: application/json" \
  -d '{
    "registrationNo": "KA01AB1234",
    "vehicleType": "TWO_WHEELER",
    "ownerName": "John Doe",
    "ownerEmail": "john@example.com",
    "slotId": "your-slot-id"
  }'
```

### Get dashboard stats:
```bash
curl http://localhost:5000/api/parkings/stats/dashboard
```

### Search vehicle:
```bash
curl http://localhost:5000/api/vehicles/registration/KA01AB1234
```

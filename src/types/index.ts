export type VehicleType = 'TWO_WHEELER' | 'FOUR_WHEELER';
export type SlotType = 'RESERVED' | 'NON_RESERVED';
export type SlotStatus = 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE';
export type ParkingStatus = 'ACTIVE' | 'COMPLETED';
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

export interface Floor {
  id: string;
  number: number;
  name: string;
  totalSlots?: number;
  availableSlots?: number;
  occupiedSlots?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Slot {
  id: string;
  slotNumber: string;
  floorId: string;
  floor?: Floor;
  vehicleType: VehicleType;
  slotType: SlotType;
  status: SlotStatus;
  reservedFor?: string | null;
  reservedEmail?: string | null;
  parkings?: Parking[];
  createdAt: string;
  updatedAt: string;
}

export interface Vehicle {
  id: string;
  registrationNo: string;
  vehicleType: VehicleType;
  ownerName: string;
  ownerEmail: string;
  ownerPhone?: string | null;
  parkings?: Parking[];
  createdAt: string;
  updatedAt: string;
}

export interface Parking {
  id: string;
  vehicleId: string;
  vehicle?: Vehicle;
  slotId: string;
  slot?: Slot;
  entryTime: string;
  exitTime?: string | null;
  status: ParkingStatus;
  duration?: number | null;
  amount?: number | null;
  payment?: Payment | null;
  isReservedSlot: boolean;
  violationNotified: boolean;
  violationWarning?: boolean;
  durationMinutes?: number;
  amountDue?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  parkingId: string;
  amount: number;
  status: PaymentStatus;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  paymentMethod?: string | null;
  paidAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalSlots: number;
  occupiedSlots: number;
  availableSlots: number;
  activeParkings: number;
  todayParkings: number;
  todayRevenue: number;
  totalRevenue: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

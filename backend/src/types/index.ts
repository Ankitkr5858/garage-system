export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface ParkingCalculation {
  duration: number;
  amount: number;
}

export interface SlotAvailability {
  floorNumber: number;
  floorName: string;
  availableSlots: number;
  totalSlots: number;
  slots: any[];
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  }

  async getFloors() {
    return this.request('/floors');
  }

  async getFloorById(id: string) {
    return this.request(`/floors/${id}`);
  }

  async createFloor(data: { number: number; name: string }) {
    return this.request('/floors', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateFloor(id: string, data: { name: string }) {
    return this.request(`/floors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteFloor(id: string) {
    return this.request(`/floors/${id}`, {
      method: 'DELETE',
    });
  }

  async getSlots(params?: Record<string, string>) {
    const query = params ? `?${new URLSearchParams(params)}` : '';
    return this.request(`/slots${query}`);
  }

  async getAvailableSlots(vehicleType?: string) {
    const query = vehicleType ? `?vehicleType=${vehicleType}` : '';
    return this.request(`/slots/available${query}`);
  }

  async getSlotById(id: string) {
    return this.request(`/slots/${id}`);
  }

  async createSlot(data: any) {
    return this.request('/slots', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateSlot(id: string, data: any) {
    return this.request(`/slots/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteSlot(id: string) {
    return this.request(`/slots/${id}`, {
      method: 'DELETE',
    });
  }

  async getVehicles(params?: Record<string, string>) {
    const query = params ? `?${new URLSearchParams(params)}` : '';
    return this.request(`/vehicles${query}`);
  }

  async getVehicleById(id: string) {
    return this.request(`/vehicles/${id}`);
  }

  async getVehicleByRegistration(registrationNo: string) {
    return this.request(`/vehicles/registration/${registrationNo}`);
  }

  async createVehicle(data: any) {
    return this.request('/vehicles', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateVehicle(id: string, data: any) {
    return this.request(`/vehicles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteVehicle(id: string) {
    return this.request(`/vehicles/${id}`, {
      method: 'DELETE',
    });
  }

  async getParkings(params?: Record<string, string>) {
    const query = params ? `?${new URLSearchParams(params)}` : '';
    return this.request(`/parkings${query}`);
  }

  async getParkingById(id: string) {
    return this.request(`/parkings/${id}`);
  }

  async parkVehicle(data: any) {
    return this.request('/parkings/park', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async exitVehicle(id: string) {
    return this.request(`/parkings/${id}/exit`, {
      method: 'POST',
    });
  }

  async getDashboardStats() {
    return this.request('/parkings/stats/dashboard');
  }

  async createPaymentOrder(parkingId: string) {
    return this.request('/parkings/payment/order', {
      method: 'POST',
      body: JSON.stringify({ parkingId }),
    });
  }

  async verifyPayment(data: any) {
    return this.request('/parkings/payment/verify', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async recordCashPayment(parkingId: string) {
    return this.request('/parkings/payment/cash', {
      method: 'POST',
      body: JSON.stringify({ parkingId }),
    });
  }
}

export default new ApiService();

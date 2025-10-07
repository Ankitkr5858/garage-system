import { useState, useEffect } from 'react';
import { MapPin } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import type { Slot, VehicleType, ApiResponse } from '../../types';

export default function AvailableSlotsView() {
  const [loading, setLoading] = useState(true);
  const [slots, setSlots] = useState<any[]>([]);
  const [vehicleType, setVehicleType] = useState<VehicleType>('TWO_WHEELER');

  useEffect(() => {
    loadAvailableSlots();
  }, [vehicleType]);

  const loadAvailableSlots = async () => {
    setLoading(true);
    try {
      const response: ApiResponse<any[]> = await api.getAvailableSlots(vehicleType);
      setSlots(response.data || []);
    } catch (err) {
      console.error('Failed to load available slots:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Filter by Vehicle Type
        </label>
        <select
          value={vehicleType}
          onChange={(e) => setVehicleType(e.target.value as VehicleType)}
          className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent"
        >
          <option value="TWO_WHEELER">Two Wheeler</option>
          <option value="FOUR_WHEELER">Four Wheeler</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : slots.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-lg">
          <p className="text-slate-600">No available slots for {vehicleType.replace('_', ' ')}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {slots.map((floor) => (
            <div key={floor.floorNumber} className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-slate-900">{floor.floorName}</h3>
                <span className="text-sm text-slate-600">
                  {floor.slots.length} available slot{floor.slots.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {floor.slots.map((slot: Slot) => (
                  <div
                    key={slot.id}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      slot.slotType === 'RESERVED'
                        ? 'border-yellow-300 bg-yellow-50'
                        : 'border-green-300 bg-green-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">{slot.slotNumber}</span>
                      <MapPin
                        className={`h-4 w-4 ${
                          slot.slotType === 'RESERVED' ? 'text-yellow-600' : 'text-green-600'
                        }`}
                      />
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {slot.slotType === 'RESERVED' ? 'Reserved' : 'Public'}
                    </p>
                    {slot.slotType === 'RESERVED' && slot.reservedFor && (
                      <p className="text-xs text-yellow-700 mt-1">
                        For: {slot.reservedFor}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

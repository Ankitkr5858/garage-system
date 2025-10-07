import { useState } from 'react';
import { Search, Clock, MapPin } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import type { Vehicle, ApiResponse } from '../../types';

export default function VehicleSearch() {
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setVehicle(null);
    setLoading(true);

    try {
      const response = await api.getVehicleByRegistration(searchQuery) as ApiResponse<Vehicle>;
      setVehicle(response.data || null);

      if (!response.data) {
        setError('Vehicle not found');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to search vehicle');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString();
  };

  const activeParking = vehicle?.parkings?.find((p) => p.status === 'ACTIVE');

  return (
    <div className="max-w-3xl mx-auto">
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex space-x-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value.toUpperCase())}
            placeholder="Enter vehicle registration number"
            className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-slate-900 text-white px-8 py-3 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center space-x-2"
          >
            <Search className="h-5 w-5" />
            <span>Search</span>
          </button>
        </div>
      </form>

      {loading && <LoadingSpinner />}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
          {error}
        </div>
      )}

      {vehicle && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Vehicle Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-600">Registration No.</p>
                <p className="font-semibold text-slate-900">{vehicle.registrationNo}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Type</p>
                <p className="font-semibold text-slate-900">
                  {vehicle.vehicleType.replace('_', ' ')}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Owner Name</p>
                <p className="font-semibold text-slate-900">{vehicle.ownerName}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Email</p>
                <p className="font-semibold text-slate-900">{vehicle.ownerEmail}</p>
              </div>
            </div>
          </div>

          {activeParking && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="text-xl font-bold text-green-900 mb-4">Currently Parked</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <MapPin className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm text-green-700">Location</p>
                    <p className="font-semibold text-green-900">
                      {activeParking.slot?.floor?.name} - Slot {activeParking.slot?.slotNumber}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Clock className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm text-green-700">Entry Time</p>
                    <p className="font-semibold text-green-900">
                      {formatDate(activeParking.entryTime)}
                    </p>
                  </div>
                </div>
                {activeParking.isReservedSlot && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-sm text-yellow-800">
                      Parked in a reserved slot
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {vehicle.parkings && vehicle.parkings.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Parking History</h3>
              <div className="space-y-3">
                {vehicle.parkings.slice(0, 5).map((parking) => (
                  <div
                    key={parking.id}
                    className="border-l-4 border-slate-300 pl-4 py-2"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {parking.slot?.floor?.name} - Slot {parking.slot?.slotNumber}
                        </p>
                        <p className="text-sm text-slate-600">
                          {formatDate(parking.entryTime)}
                          {parking.exitTime && ` - ${formatDate(parking.exitTime)}`}
                        </p>
                      </div>
                      {parking.amount && (
                        <div className="text-right">
                          <p className="font-semibold text-slate-900">₹{parking.amount}</p>
                          <p className="text-sm text-slate-600">
                            {parking.duration} min
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

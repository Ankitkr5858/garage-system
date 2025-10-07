import { useState, useEffect } from 'react';
import { LogOut, DollarSign } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import type { Parking, ApiResponse } from '../../types';

export default function ParkingManagement() {
  const [parkings, setParkings] = useState<Parking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ACTIVE' | 'COMPLETED' | 'ALL'>('ACTIVE');

  useEffect(() => {
    loadParkings();
  }, [filter]);

  const loadParkings = async () => {
    setLoading(true);
    try {
      const params = filter !== 'ALL' ? { status: filter } : {};
      const response: ApiResponse<Parking[]> = await api.getParkings(params);
      setParkings(response.data || []);
    } catch (err) {
      console.error('Failed to load parkings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExit = async (id: string) => {
    if (!confirm('Process vehicle exit?')) return;

    try {
      await api.exitVehicle(id);
      loadParkings();
      alert('Vehicle exited successfully! Payment details sent via email.');
    } catch (err: any) {
      alert(err.message || 'Failed to process exit');
    }
  };

  const handlePayment = async (parkingId: string) => {
    if (!confirm('Record cash payment?')) return;

    try {
      await api.recordCashPayment(parkingId);
      alert('Payment recorded successfully!');
      loadParkings();
    } catch (err: any) {
      alert(err.message || 'Failed to record payment');
    }
  };

  const formatDate = (date: string) => new Date(date).toLocaleString();

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Parking Management</h2>
        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('ACTIVE')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'ACTIVE'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Active
          </button>
          <button
            onClick={() => setFilter('COMPLETED')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'COMPLETED'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Completed
          </button>
          <button
            onClick={() => setFilter('ALL')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">
                  Vehicle
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">
                  Owner
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">
                  Slot
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">
                  Entry Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">
                  Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">
                  Amount
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-700 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {parkings.map((parking) => (
                <tr key={parking.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="font-semibold text-slate-900">
                        {parking.vehicle?.registrationNo}
                      </div>
                      <div className="text-sm text-slate-600">
                        {parking.vehicle?.vehicleType.replace('_', ' ')}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-slate-900">{parking.vehicle?.ownerName}</div>
                    <div className="text-sm text-slate-600">{parking.vehicle?.ownerEmail}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-slate-900">
                      {parking.slot?.floor?.name}
                    </div>
                    <div className="text-sm text-slate-600">Slot {parking.slot?.slotNumber}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-600 text-sm">
                    {formatDate(parking.entryTime)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                    {parking.duration ? `${parking.duration} min` : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {parking.amount ? (
                      <div>
                        <div className="font-semibold text-slate-900">
                          ₹{Number(parking.amount).toFixed(2)}
                        </div>
                        {parking.payment && (
                          <span
                            className={`text-xs px-2 py-1 rounded ${
                              parking.payment.status === 'COMPLETED'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}
                          >
                            {parking.payment.status}
                          </span>
                        )}
                      </div>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                    {parking.status === 'ACTIVE' && (
                      <button
                        onClick={() => handleExit(parking.id)}
                        className="inline-flex items-center space-x-1 text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1 rounded transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Exit</span>
                      </button>
                    )}
                    {parking.status === 'COMPLETED' &&
                      parking.payment?.status !== 'COMPLETED' && (
                        <button
                          onClick={() => handlePayment(parking.id)}
                          className="inline-flex items-center space-x-1 text-green-700 hover:text-green-900 bg-green-100 hover:bg-green-200 px-3 py-1 rounded transition-colors"
                        >
                          <DollarSign className="h-4 w-4" />
                          <span>Cash Payment</span>
                        </button>
                      )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

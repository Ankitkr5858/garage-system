import { useState, useEffect } from 'react';
import { DollarSign, Car, MapPin, TrendingUp, Building2, ParkingSquare, Activity } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import FloorManagement from '../components/admin/FloorManagement';
import SlotManagement from '../components/admin/SlotManagement';
import ParkingManagement from '../components/admin/ParkingManagement';
import type { DashboardStats, ApiResponse } from '../types';

type Tab = 'dashboard' | 'floors' | 'slots' | 'parkings';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await api.getDashboardStats() as ApiResponse<DashboardStats>;
      setStats(response.data || null);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Admin Dashboard</h1>
          <p className="text-slate-600">Manage your garage operations</p>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
          <div className="border-b border-slate-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                  activeTab === 'dashboard'
                    ? 'border-b-2 border-slate-900 text-slate-900'
                    : 'text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <Activity className="h-5 w-5 inline-block mr-2" />
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('floors')}
                className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                  activeTab === 'floors'
                    ? 'border-b-2 border-slate-900 text-slate-900'
                    : 'text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <Building2 className="h-5 w-5 inline-block mr-2" />
                Floors
              </button>
              <button
                onClick={() => setActiveTab('slots')}
                className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                  activeTab === 'slots'
                    ? 'border-b-2 border-slate-900 text-slate-900'
                    : 'text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <ParkingSquare className="h-5 w-5 inline-block mr-2" />
                Slots
              </button>
              <button
                onClick={() => setActiveTab('parkings')}
                className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                  activeTab === 'parkings'
                    ? 'border-b-2 border-slate-900 text-slate-900'
                    : 'text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <Car className="h-5 w-5 inline-block mr-2" />
                Parkings
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'dashboard' && (
              <div>
                {loading ? (
                  <LoadingSpinner />
                ) : stats ? (
                  <div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                      <div className="bg-gradient-to-br from-slate-500 to-slate-600 rounded-lg p-6 text-white">
                        <div className="flex items-center justify-between mb-2">
                          <MapPin className="h-8 w-8" />
                          <span className="text-3xl font-bold">{stats.totalSlots}</span>
                        </div>
                        <p className="text-slate-100">Total Slots</p>
                      </div>

                      <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white">
                        <div className="flex items-center justify-between mb-2">
                          <MapPin className="h-8 w-8" />
                          <span className="text-3xl font-bold">{stats.availableSlots}</span>
                        </div>
                        <p className="text-green-100">Available</p>
                      </div>

                      <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg p-6 text-white">
                        <div className="flex items-center justify-between mb-2">
                          <Car className="h-8 w-8" />
                          <span className="text-3xl font-bold">{stats.occupiedSlots}</span>
                        </div>
                        <p className="text-red-100">Occupied</p>
                      </div>

                      <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
                        <div className="flex items-center justify-between mb-2">
                          <Activity className="h-8 w-8" />
                          <span className="text-3xl font-bold">{stats.activeParkings}</span>
                        </div>
                        <p className="text-blue-100">Active Parkings</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-white border border-slate-200 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold text-slate-900">Today's Parkings</h3>
                          <TrendingUp className="h-6 w-6 text-slate-600" />
                        </div>
                        <p className="text-3xl font-bold text-slate-900">{stats.todayParkings}</p>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold text-slate-900">Today's Revenue</h3>
                          <DollarSign className="h-6 w-6 text-green-600" />
                        </div>
                        <p className="text-3xl font-bold text-green-600">
                          ₹{stats.todayRevenue.toFixed(2)}
                        </p>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold text-slate-900">Total Revenue</h3>
                          <DollarSign className="h-6 w-6 text-green-600" />
                        </div>
                        <p className="text-3xl font-bold text-green-600">
                          ₹{stats.totalRevenue.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-center text-slate-600">Failed to load dashboard stats</p>
                )}
              </div>
            )}

            {activeTab === 'floors' && <FloorManagement />}
            {activeTab === 'slots' && <SlotManagement />}
            {activeTab === 'parkings' && <ParkingManagement />}
          </div>
        </div>
      </div>
    </div>
  );
}

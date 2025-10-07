import { useState } from 'react';
import { Car, Search, MapPin } from 'lucide-react';
import ParkVehicleForm from '../components/user/ParkVehicleForm';
import VehicleSearch from '../components/user/VehicleSearch';
import AvailableSlotsView from '../components/user/AvailableSlotsView';

type Tab = 'park' | 'search' | 'available';

export default function UserPortal() {
  const [activeTab, setActiveTab] = useState<Tab>('park');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Welcome to Garage Management</h1>
          <p className="text-slate-600">Park your vehicle or check available slots</p>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="border-b border-slate-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('park')}
                className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                  activeTab === 'park'
                    ? 'border-b-2 border-slate-900 text-slate-900'
                    : 'text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <Car className="h-5 w-5 inline-block mr-2" />
                Park Vehicle
              </button>
              <button
                onClick={() => setActiveTab('search')}
                className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                  activeTab === 'search'
                    ? 'border-b-2 border-slate-900 text-slate-900'
                    : 'text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <Search className="h-5 w-5 inline-block mr-2" />
                Search Vehicle
              </button>
              <button
                onClick={() => setActiveTab('available')}
                className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                  activeTab === 'available'
                    ? 'border-b-2 border-slate-900 text-slate-900'
                    : 'text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <MapPin className="h-5 w-5 inline-block mr-2" />
                Available Slots
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'park' && <ParkVehicleForm />}
            {activeTab === 'search' && <VehicleSearch />}
            {activeTab === 'available' && <AvailableSlotsView />}
          </div>
        </div>
      </div>
    </div>
  );
}

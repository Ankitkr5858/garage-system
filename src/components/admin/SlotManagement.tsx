import { useState, useEffect } from 'react';
import { Plus, CreditCard as Edit2, Trash2, MapPin } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import type { Slot, Floor, ApiResponse, VehicleType, SlotType, SlotStatus } from '../../types';

export default function SlotManagement() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSlot, setEditingSlot] = useState<Slot | null>(null);
  const [formData, setFormData] = useState({
    slotNumber: '',
    floorId: '',
    vehicleType: 'TWO_WHEELER' as VehicleType,
    slotType: 'NON_RESERVED' as SlotType,
    status: 'AVAILABLE' as SlotStatus,
    reservedFor: '',
    reservedEmail: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [slotsRes, floorsRes]: [ApiResponse<Slot[]>, ApiResponse<Floor[]>] = await Promise.all([
        api.getSlots(),
        api.getFloors(),
      ]);
      setSlots(slotsRes.data || []);
      setFloors(floorsRes.data || []);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingSlot) {
        await api.updateSlot(editingSlot.id, formData);
      } else {
        await api.createSlot(formData);
      }

      setShowModal(false);
      setEditingSlot(null);
      resetForm();
      loadData();
    } catch (err: any) {
      alert(err.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;

    try {
      await api.deleteSlot(id);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete slot');
    }
  };

  const resetForm = () => {
    setFormData({
      slotNumber: '',
      floorId: '',
      vehicleType: 'TWO_WHEELER',
      slotType: 'NON_RESERVED',
      status: 'AVAILABLE',
      reservedFor: '',
      reservedEmail: '',
    });
  };

  const openEditModal = (slot: Slot) => {
    setEditingSlot(slot);
    setFormData({
      slotNumber: slot.slotNumber,
      floorId: slot.floorId,
      vehicleType: slot.vehicleType,
      slotType: slot.slotType,
      status: slot.status,
      reservedFor: slot.reservedFor || '',
      reservedEmail: slot.reservedEmail || '',
    });
    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingSlot(null);
    resetForm();
    setShowModal(true);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Slot Management</h2>
        <button
          onClick={openCreateModal}
          className="bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Add Slot</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">Slot</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">Floor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">Vehicle</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">Reserved</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {slots.map((slot) => (
                <tr key={slot.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-900">
                    {slot.slotNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                    {slot.floor?.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded ${
                        slot.slotType === 'RESERVED'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {slot.slotType}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                    {slot.vehicleType.replace('_', ' ')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded ${
                        slot.status === 'AVAILABLE'
                          ? 'bg-green-100 text-green-800'
                          : slot.status === 'OCCUPIED'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {slot.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-600 text-sm">
                    {slot.reservedFor || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <button
                      onClick={() => openEditModal(slot)}
                      className="text-slate-600 hover:text-slate-900 mr-3"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(slot.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-8 max-w-2xl w-full m-4">
            <h3 className="text-2xl font-bold text-slate-900 mb-6">
              {editingSlot ? 'Edit Slot' : 'Add New Slot'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Slot Number
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.slotNumber}
                    onChange={(e) => setFormData({ ...formData, slotNumber: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Floor</label>
                  <select
                    required
                    value={formData.floorId}
                    onChange={(e) => setFormData({ ...formData, floorId: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500"
                  >
                    <option value="">Select floor</option>
                    {floors.map((floor) => (
                      <option key={floor.id} value={floor.id}>
                        {floor.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Vehicle Type
                  </label>
                  <select
                    value={formData.vehicleType}
                    onChange={(e) =>
                      setFormData({ ...formData, vehicleType: e.target.value as VehicleType })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500"
                  >
                    <option value="TWO_WHEELER">Two Wheeler</option>
                    <option value="FOUR_WHEELER">Four Wheeler</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Slot Type
                  </label>
                  <select
                    value={formData.slotType}
                    onChange={(e) =>
                      setFormData({ ...formData, slotType: e.target.value as SlotType })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500"
                  >
                    <option value="NON_RESERVED">Non-Reserved</option>
                    <option value="RESERVED">Reserved</option>
                  </select>
                </div>

                {formData.slotType === 'RESERVED' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Reserved For
                      </label>
                      <input
                        type="text"
                        value={formData.reservedFor}
                        onChange={(e) =>
                          setFormData({ ...formData, reservedFor: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Reserved Email
                      </label>
                      <input
                        type="email"
                        value={formData.reservedEmail}
                        onChange={(e) =>
                          setFormData({ ...formData, reservedEmail: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value as SlotStatus })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500"
                  >
                    <option value="AVAILABLE">Available</option>
                    <option value="OCCUPIED">Occupied</option>
                    <option value="MAINTENANCE">Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800"
                >
                  {editingSlot ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Plus, CreditCard as Edit2, Trash2, Building2 } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import type { Floor, ApiResponse } from '../../types';

export default function FloorManagement() {
  const [floors, setFloors] = useState<Floor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFloor, setEditingFloor] = useState<Floor | null>(null);
  const [formData, setFormData] = useState({ number: '', name: '' });

  useEffect(() => {
    loadFloors();
  }, []);

  const loadFloors = async () => {
    try {
      const response: ApiResponse<Floor[]> = await api.getFloors();
      setFloors(response.data || []);
    } catch (err) {
      console.error('Failed to load floors:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingFloor) {
        await api.updateFloor(editingFloor.id, { name: formData.name });
      } else {
        await api.createFloor({ number: Number(formData.number), name: formData.name });
      }

      setShowModal(false);
      setEditingFloor(null);
      setFormData({ number: '', name: '' });
      loadFloors();
    } catch (err: any) {
      alert(err.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this floor?')) return;

    try {
      await api.deleteFloor(id);
      loadFloors();
    } catch (err: any) {
      alert(err.message || 'Failed to delete floor');
    }
  };

  const openEditModal = (floor: Floor) => {
    setEditingFloor(floor);
    setFormData({ number: floor.number.toString(), name: floor.name });
    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingFloor(null);
    setFormData({ number: '', name: '' });
    setShowModal(true);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Floor Management</h2>
        <button
          onClick={openCreateModal}
          className="bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Add Floor</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {floors.map((floor) => (
          <div
            key={floor.id}
            className="bg-white border border-slate-200 rounded-lg p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-slate-100 p-3 rounded-lg">
                  <Building2 className="h-6 w-6 text-slate-700" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{floor.name}</h3>
                  <p className="text-sm text-slate-600">Floor {floor.number}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => openEditModal(floor)}
                  className="text-slate-600 hover:text-slate-900 transition-colors"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(floor.id)}
                  className="text-red-600 hover:text-red-900 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {floor.totalSlots !== undefined && (
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-slate-50 rounded p-2">
                  <p className="text-2xl font-bold text-slate-900">{floor.totalSlots}</p>
                  <p className="text-xs text-slate-600">Total</p>
                </div>
                <div className="bg-green-50 rounded p-2">
                  <p className="text-2xl font-bold text-green-600">{floor.availableSlots}</p>
                  <p className="text-xs text-green-700">Available</p>
                </div>
                <div className="bg-red-50 rounded p-2">
                  <p className="text-2xl font-bold text-red-600">{floor.occupiedSlots}</p>
                  <p className="text-xs text-red-700">Occupied</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold text-slate-900 mb-6">
              {editingFloor ? 'Edit Floor' : 'Add New Floor'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Floor Number
                </label>
                <input
                  type="number"
                  required
                  disabled={!!editingFloor}
                  value={formData.number}
                  onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Floor Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                  placeholder="e.g., Ground Floor, Basement 1"
                />
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  {editingFloor ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

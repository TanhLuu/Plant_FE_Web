'use client';

import { useEffect, useState, FormEvent } from 'react';
import { Plus, Pencil, Trash2, Leaf, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  getAllSpeciesUseCase,
  createSpeciesUseCase,
  updateSpeciesUseCase,
  deleteSpeciesUseCase,
} from '@/features/species/domain/usecases/species.usecases';
import {
  PlantSpecies,
  CreatePlantSpeciesRequest,
  LightLevel,
} from '@/features/species/data/models/species.model';

type FormState = {
  speciesName: string;
  scientificName: string;
  recommendedWaterIntervalDays: string;
  recommendedLightLevel: LightLevel | '';
  description: string;
  careInstructions: string;
};

const emptyForm: FormState = {
  speciesName: '',
  scientificName: '',
  recommendedWaterIntervalDays: '',
  recommendedLightLevel: '',
  description: '',
  careInstructions: '',
};

export default function SpeciesAdminPage() {
  const [species, setSpecies] = useState<PlantSpecies[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<PlantSpecies | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadSpecies = async () => {
    setIsLoading(true);
    try {
      const data = await getAllSpeciesUseCase();
      setSpecies(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể tải danh sách loài cây';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSpecies();
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    setForm(emptyForm);
    setIsModalOpen(true);
  };

  const openEditModal = (item: PlantSpecies) => {
    setEditing(item);
    setForm({
      speciesName: item.speciesName,
      scientificName: item.scientificName ?? '',
      recommendedWaterIntervalDays:
        item.recommendedWaterIntervalDays != null
          ? String(item.recommendedWaterIntervalDays)
          : '',
      recommendedLightLevel: (item.lightLevel as LightLevel) ?? '',
      description: item.description ?? '',
      careInstructions: item.careInstructions ?? '',
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.speciesName.trim()) {
      toast.error('Vui lòng nhập tên loài cây');
      return;
    }
    setIsSubmitting(true);
    try {
      const payload: CreatePlantSpeciesRequest = {
        speciesName: form.speciesName.trim(),
        scientificName: form.scientificName.trim() || null,
        recommendedWaterIntervalDays: form.recommendedWaterIntervalDays
          ? Number(form.recommendedWaterIntervalDays)
          : null,
        recommendedLightLevel:
          (form.recommendedLightLevel as LightLevel) || null,
        description: form.description.trim() || null,
        careInstructions: form.careInstructions.trim() || null,
      };
      if (editing) {
        await updateSpeciesUseCase(editing.id, payload);
        toast.success('Cập nhật loài cây thành công');
      } else {
        await createSpeciesUseCase(payload);
        toast.success('Thêm loài cây thành công');
      }
      closeModal();
      await loadSpecies();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Thao tác thất bại';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item: PlantSpecies) => {
    if (
      !window.confirm(
        `Bạn có chắc chắn muốn xóa loài cây "${item.speciesName}"? Thao tác này không thể hoàn tác.`
      )
    ) {
      return;
    }
    try {
      await deleteSpeciesUseCase(item.id);
      toast.success('Xóa loài cây thành công');
      await loadSpecies();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Xóa thất bại';
      toast.error(message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Quản lý loài cây</h1>
          <p className="text-gray-500">
            Danh mục loài cây cho phép người dùng lựa chọn khi tạo cây trồng
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Thêm loài cây
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600" />
        </div>
      ) : species.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center">
          <Leaf className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Chưa có loài cây nào
          </h3>
          <p className="text-gray-500">Bắt đầu bằng cách thêm loài cây đầu tiên</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Tên loài
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Tên khoa học
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Tưới nước (ngày)
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Ánh sáng
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {species.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-800">
                    {item.speciesName}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 italic">
                    {item.scientificName || '—'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {item.recommendedWaterIntervalDays ?? '—'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {item.lightLevel ?? '—'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="Sửa"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        title="Xóa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">
                {editing ? 'Sửa loài cây' : 'Thêm loài cây'}
              </h2>
              <button
                onClick={closeModal}
                disabled={isSubmitting}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên loài cây <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.speciesName}
                  onChange={(e) => setForm({ ...form, speciesName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="VD: Monstera Deliciosa"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên khoa học
                </label>
                <input
                  type="text"
                  value={form.scientificName}
                  onChange={(e) => setForm({ ...form, scientificName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="VD: Monstera deliciosa"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Chu kỳ tưới nước (ngày)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={form.recommendedWaterIntervalDays}
                    onChange={(e) =>
                      setForm({ ...form, recommendedWaterIntervalDays: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="VD: 7"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mức ánh sáng
                  </label>
                  <select
                    value={form.recommendedLightLevel}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        recommendedLightLevel: e.target.value as LightLevel | '',
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">-- Chọn --</option>
                    <option value="Low">Thấp</option>
                    <option value="Medium">Trung bình</option>
                    <option value="High">Cao</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mô tả
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hướng dẫn chăm sóc
                </label>
                <textarea
                  rows={3}
                  value={form.careInstructions}
                  onChange={(e) =>
                    setForm({ ...form, careInstructions: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Đang lưu...' : editing ? 'Cập nhật' : 'Thêm mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

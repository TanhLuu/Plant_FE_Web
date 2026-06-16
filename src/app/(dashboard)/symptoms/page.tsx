'use client';

import { useEffect, useState, FormEvent } from 'react';
import { Plus, Pencil, Trash2, AlertCircle, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  getAllSymptomsUseCase,
  createSymptomUseCase,
  updateSymptomUseCase,
  deleteSymptomUseCase,
} from '@/features/symptom/domain/usecases/symptom.usecases';
import { Symptom } from '@/features/symptom/data/models/symptom.model';

type FormState = {
  symptomName: string;
  description: string;
};

const emptyForm: FormState = {
  symptomName: '',
  description: '',
};

export default function SymptomsAdminPage() {
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Symptom | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadSymptoms = async () => {
    setIsLoading(true);
    try {
      const data = await getAllSymptomsUseCase();
      setSymptoms(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể tải danh sách triệu chứng';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSymptoms();
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    setForm(emptyForm);
    setIsModalOpen(true);
  };

  const openEditModal = (item: Symptom) => {
    setEditing(item);
    setForm({
      symptomName: item.symptomName,
      description: item.description ?? '',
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
    if (!form.symptomName.trim()) {
      toast.error('Vui lòng nhập tên triệu chứng');
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        symptomName: form.symptomName.trim(),
        description: form.description.trim() || null,
      };
      if (editing) {
        await updateSymptomUseCase(editing.id, payload);
        toast.success('Cập nhật triệu chứng thành công');
      } else {
        await createSymptomUseCase(payload);
        toast.success('Thêm triệu chứng thành công');
      }
      closeModal();
      await loadSymptoms();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Thao tác thất bại';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item: Symptom) => {
    if (
      !window.confirm(
        `Bạn có chắc chắn muốn xóa triệu chứng "${item.symptomName}"? Thao tác này không thể hoàn tác.`
      )
    ) {
      return;
    }
    try {
      await deleteSymptomUseCase(item.id);
      toast.success('Xóa triệu chứng thành công');
      await loadSymptoms();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Xóa thất bại';
      toast.error(message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Quản lý triệu chứng</h1>
          <p className="text-gray-500">
            Danh mục triệu chứng để người dùng ghi nhận khi cây có dấu hiệu bất thường
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Thêm triệu chứng
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600" />
        </div>
      ) : symptoms.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center">
          <AlertCircle className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Chưa có triệu chứng nào
          </h3>
          <p className="text-gray-500">Bắt đầu bằng cách thêm triệu chứng đầu tiên</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase w-20">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Tên triệu chứng
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Mô tả
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {symptoms.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-600">{item.id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-800">
                    {item.symptomName}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {item.description || '—'}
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
          <div className="bg-white rounded-xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">
                {editing ? 'Sửa triệu chứng' : 'Thêm triệu chứng'}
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
                  Tên triệu chứng <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.symptomName}
                  onChange={(e) => setForm({ ...form, symptomName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="VD: Lá vàng"
                />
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
                  placeholder="Mô tả chi tiết về triệu chứng..."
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

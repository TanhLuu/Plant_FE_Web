'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MessageSquare, Eye, Plus } from 'lucide-react';
import { getMyConsultationsUseCase } from '@/features/consultation/domain/usecases/consultation.usecases';
import { Consultation, ConsultationStatus } from '@/features/consultation/data/models/consultation.model';
import { StatusBadge, SeverityBadge } from '@/components/shared/StatusBadge';
import { PageHeader } from '@/components/shared/PageHeader';

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'Pending', label: 'Đang chờ' },
  { value: 'Accepted', label: 'Đã nhận' },
  { value: 'Completed', label: 'Hoàn thành' },
  { value: 'Rejected', label: 'Từ chối' },
  { value: 'Cancelled', label: 'Đã hủy' },
];

export default function ConsultationsPage() {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    const fetchConsultations = async () => {
      try {
        const data = await getMyConsultationsUseCase();
        setConsultations(data);
      } catch (error) {
        console.error('Failed to fetch consultations:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchConsultations();
  }, []);

  const filteredConsultations =
    statusFilter === 'all'
      ? consultations
      : consultations.filter((c) => c.status === statusFilter);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quản lý tư vấn"
        description="Danh sách yêu cầu tư vấn từ người dùng"
        action={
          <Link
            href="/consultations/new"
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
          >
            <Plus className="w-4 h-4" />
            Tạo yêu cầu tư vấn
          </Link>
        }
      />

      {/* Filter tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.value}
            onClick={() => setStatusFilter(filter.value)}
            className={`px-4 py-2 text-sm rounded-lg transition-colors ${
              statusFilter === filter.value
                ? 'bg-green-600 text-white'
                : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {filteredConsultations.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center">
          <MessageSquare className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Không có yêu cầu tư vấn
          </h3>
          <p className="text-gray-500">Chưa có yêu cầu tư vấn nào trong trạng thái này</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Chủ đề
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Người dùng
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Cây trồng
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Mức độ
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Trạng thái
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Chuyên gia
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Ngày tạo
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredConsultations.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-600">{c.id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-800 max-w-[200px] truncate">
                    {c.subject}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{c.userName}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{c.plantName}</td>
                  <td className="px-6 py-4">
                    <SeverityBadge severity={c.severity} />
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {c.expertName || '—'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(c.createdAt).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/consultations/${c.id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-green-600 hover:bg-green-50 rounded-lg"
                    >
                      <Eye className="w-4 h-4" />
                      Chi tiết
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

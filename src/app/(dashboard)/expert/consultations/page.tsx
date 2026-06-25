'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, CheckCircle, Loader2 } from 'lucide-react';
import { getAllRequestsUseCase, acceptConsultationUseCase } from '@/features/consultation/domain/usecases/consultation.usecases';
import { Consultation } from '@/features/consultation/data/models/consultation.model';
import { StatusBadge, SeverityBadge } from '@/components/shared/StatusBadge';
import { PageHeader } from '@/components/shared/PageHeader';
import { toast } from 'sonner';

type TabFilter = 'all' | 'Pending' | 'Accepted' | 'Completed';

const TABS: { value: TabFilter; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'Pending', label: 'Đang chờ' },
  { value: 'Accepted', label: 'Đang xử lý' },
  { value: 'Completed', label: 'Hoàn thành' },
];

export default function ExpertConsultationsPage() {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabFilter>('all');

  const fetchData = async () => {
    try {
      const data = await getAllRequestsUseCase();
      setConsultations(data);
    } catch (error) {
      console.error('Failed to fetch consultations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredConsultations =
    activeTab === 'all'
      ? consultations
      : consultations.filter((c) => c.status === activeTab);

  const [submittingIds, setSubmittingIds] = useState<number[]>([]);

  const handleAccept = async (id: number) => {
    setSubmittingIds((prev) => [...prev, id]);
    try {
      await acceptConsultationUseCase(id);
      toast.success('Đã nhận yêu cầu tư vấn thành công');
      await fetchData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Thao tác nhận yêu cầu thất bại');
    } finally {
      setSubmittingIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const getActionButtons = (consultation: Consultation) => {
    const isSubmitting = submittingIds.includes(consultation.id);

    switch (consultation.status) {
      case 'Pending':
        return (
          <button
            onClick={() => handleAccept(consultation.id)}
            disabled={isSubmitting}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg font-medium disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle className="w-4 h-4" />
            )}
            Nhận
          </button>
        );
      case 'Accepted':
        return (
          <Link
            href={`/expert/consultations/${consultation.id}`}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-green-600 hover:bg-green-50 rounded-lg font-medium"
          >
            <CheckCircle className="w-4 h-4" />
            Xử lý
          </Link>
        );
      default:
        return (
          <Link
            href={`/expert/consultations/${consultation.id}`}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 rounded-lg"
          >
            <Eye className="w-4 h-4" />
            Xem
          </Link>
        );
    }
  };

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
        title="Hàng chờ tư vấn"
        description="Danh sách yêu cầu tư vấn cần xử lý"
      />

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {TABS.map((tab) => {
          const count =
            tab.value === 'all'
              ? consultations.length
              : consultations.filter((c) => c.status === tab.value).length;
          return (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`px-4 py-2 text-sm rounded-md transition-colors ${
                activeTab === tab.value
                  ? 'bg-white text-green-700 font-semibold shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {tab.label}
              <span className="ml-1.5 text-xs text-gray-400">({count})</span>
            </button>
          );
        })}
      </div>

      {filteredConsultations.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center">
          <CheckCircle className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Không có yêu cầu</h3>
          <p className="text-gray-500">Không có yêu cầu tư vấn nào trong danh mục này</p>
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
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(c.createdAt).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="px-6 py-4 text-right">{getActionButtons(c)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

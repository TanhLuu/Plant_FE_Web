'use client';

import { useEffect, useState } from 'react';
import { Eye, MessageSquare } from 'lucide-react';
import { getAdminConsultationsUseCase } from '@/features/consultation/domain/usecases/consultation.usecases';
import { Consultation, ConsultationStatus, SeverityLevel } from '@/features/consultation/data/models/consultation.model';
import { StatusBadge, SeverityBadge } from '@/components/shared/StatusBadge';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { Column } from '@/components/shared/DataTable';

export default function AdminConsultationsPage() {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [selectedConsultation, setSelectedConsultation] = useState<Consultation | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAdminConsultationsUseCase();
        setConsultations(data);
      } catch (error) {
        console.error('Failed to fetch admin consultations:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredConsultations = consultations.filter((c) => {
    if (statusFilter !== 'all' && c.status !== statusFilter) return false;
    if (severityFilter !== 'all' && c.severity !== severityFilter) return false;
    return true;
  });

  const columns: Column<Consultation>[] = [
    { key: 'id', header: 'ID', className: 'w-16' },
    { key: 'userName', header: 'Người dùng' },
    { key: 'plantName', header: 'Cây trồng' },
    { key: 'subject', header: 'Chủ đề', className: 'max-w-[200px]' },
    {
      key: 'severity',
      header: 'Mức độ',
      render: (item) => <SeverityBadge severity={item.severity} />,
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (item) => <StatusBadge status={item.status} />,
    },
    { key: 'expertName', header: 'Chuyên gia', render: (item) => item.expertName || '—' },
    {
      key: 'createdAt',
      header: 'Ngày tạo',
      render: (item) => new Date(item.createdAt).toLocaleDateString('vi-VN'),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right',
      render: (item) => (
        <button
          onClick={() => setSelectedConsultation(item)}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-green-600 hover:bg-green-50 rounded-lg"
        >
          <Eye className="w-4 h-4" />
          Chi tiết
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quản lý tư vấn"
        description="Xem tất cả yêu cầu tư vấn trong hệ thống"
      />

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
          >
            <option value="all">Tất cả</option>
            <option value="Pending">Đang chờ</option>
            <option value="Accepted">Đã nhận</option>
            <option value="Completed">Hoàn thành</option>
            <option value="Rejected">Từ chối</option>
            <option value="Cancelled">Đã hủy</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mức độ</label>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
          >
            <option value="all">Tất cả</option>
            <option value="Mild">Nhẹ</option>
            <option value="Moderate">Trung bình</option>
            <option value="Severe">Nặng</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredConsultations}
        isLoading={isLoading}
        keyExtractor={(item) => item.id}
        searchable
        searchPlaceholder="Tìm theo chủ đề, người dùng..."
        searchKeys={['subject', 'userName', 'plantName', 'expertName']}
        emptyMessage="Không có yêu cầu tư vấn nào"
      />

      {/* Detail Modal */}
      {selectedConsultation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">
                Chi tiết yêu cầu #{selectedConsultation.id}
              </h2>
              <button
                onClick={() => setSelectedConsultation(null)}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-gray-800 text-lg">{selectedConsultation.subject}</h3>
                <div className="flex items-center gap-2 mt-2">
                  <SeverityBadge severity={selectedConsultation.severity} />
                  <StatusBadge status={selectedConsultation.status} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Người dùng</span>
                  <p className="font-medium text-gray-800">{selectedConsultation.userName}</p>
                </div>
                <div>
                  <span className="text-gray-500">Cây trồng</span>
                  <p className="font-medium text-gray-800">{selectedConsultation.plantName}</p>
                </div>
                <div>
                  <span className="text-gray-500">Chuyên gia</span>
                  <p className="font-medium text-gray-800">{selectedConsultation.expertName || 'Chưa phân công'}</p>
                </div>
                <div>
                  <span className="text-gray-500">Ngày tạo</span>
                  <p className="font-medium text-gray-800">
                    {new Date(selectedConsultation.createdAt).toLocaleString('vi-VN')}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Mô tả</h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-800 whitespace-pre-wrap">{selectedConsultation.description}</p>
                </div>
              </div>

              {selectedConsultation.expertNotes && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Ghi chú chuyên gia</h4>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-gray-800 whitespace-pre-wrap">{selectedConsultation.expertNotes}</p>
                  </div>
                </div>
              )}

              {selectedConsultation.recommendations && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Khuyến nghị</h4>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="text-gray-800 whitespace-pre-wrap">{selectedConsultation.recommendations}</p>
                  </div>
                </div>
              )}

              {selectedConsultation.resolvedAt && (
                <div className="text-sm text-gray-500">
                  Giải quyết lúc: {new Date(selectedConsultation.resolvedAt).toLocaleString('vi-VN')}
                </div>
              )}
            </div>
            <div className="flex justify-end p-6 border-t">
              <button
                onClick={() => setSelectedConsultation(null)}
                className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

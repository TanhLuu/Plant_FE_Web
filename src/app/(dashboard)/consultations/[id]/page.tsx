'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import {
  getConsultationByIdUseCase,
  acceptExpertRequestUseCase,
  completeExpertRequestUseCase,
} from '@/features/consultation/domain/usecases/consultation.usecases';
import { Consultation } from '@/features/consultation/data/models/consultation.model';
import { useAuth } from '@/core/store/auth.store';

export default function ConsultationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const id = Number(params.id);

  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchConsultation = async () => {
      try {
        const data = await getConsultationByIdUseCase(id);
        setConsultation(data);
      } catch (error) {
        console.error('Failed to fetch consultation:', error);
        toast.error('Không thể tải chi tiết tư vấn');
      } finally {
        setIsLoading(false);
      }
    };

    if (id) fetchConsultation();
  }, [id]);

  const handleAccept = async () => {
    setIsSubmitting(true);
    try {
      await acceptExpertRequestUseCase(id);
      toast.success('Đã nhận yêu cầu tư vấn');
      const data = await getConsultationByIdUseCase(id);
      setConsultation(data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Thao tác thất bại');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComplete = async () => {
    setIsSubmitting(true);
    try {
      await completeExpertRequestUseCase(id);
      toast.success('Đã hoàn thành tư vấn');
      router.push('/consultations');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Thao tác thất bại');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!consultation) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Không tìm thấy yêu cầu tư vấn</p>
        <Link href="/consultations" className="text-green-600 hover:underline mt-4 inline-block">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <Link
        href="/consultations"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800"
      >
        <ArrowLeft className="w-5 h-5" />
        Quay lại danh sách
      </Link>

      <div className="bg-white rounded-xl p-8 shadow-sm space-y-6">
        <div>
          <div className="flex items-start justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-800">{consultation.title}</h1>
            <span
              className={`px-3 py-1 text-sm rounded-full ${
                consultation.status === 'pending'
                  ? 'bg-yellow-100 text-yellow-700'
                  : consultation.status === 'in_progress'
                  ? 'bg-blue-100 text-blue-700'
                  : consultation.status === 'resolved'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {consultation.status}
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span>Ưu tiên: {consultation.priority}</span>
            <span>•</span>
            <span>Tạo lúc: {new Date(consultation.createdAt).toLocaleString('vi-VN')}</span>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-2">Mô tả</h2>
          <p className="text-gray-800 whitespace-pre-wrap">{consultation.description}</p>
        </div>

        {user?.role === 'expert' && consultation.status === 'pending' && (
          <div className="flex gap-3 pt-4 border-t">
            <button
              onClick={handleAccept}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <CheckCircle className="w-5 h-5" />
              Nhận yêu cầu
            </button>
          </div>
        )}

        {user?.role === 'expert' && consultation.status === 'in_progress' && (
          <div className="flex gap-3 pt-4 border-t">
            <button
              onClick={handleComplete}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              <CheckCircle className="w-5 h-5" />
              Hoàn thành
            </button>
            <button
              disabled
              className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-500 rounded-lg cursor-not-allowed"
            >
              <XCircle className="w-5 h-5" />
              Đóng
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

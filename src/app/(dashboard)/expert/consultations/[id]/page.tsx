'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  getConsultationByIdUseCase,
  acceptConsultationUseCase,
  completeConsultationUseCase,
} from '@/features/consultation/domain/usecases/consultation.usecases';
import { Consultation } from '@/features/consultation/data/models/consultation.model';
import { StatusBadge, SeverityBadge } from '@/components/shared/StatusBadge';

const completeSchema = z.object({
  expertNotes: z.string().optional(),
  recommendations: z.string().optional(),
  actionStatus: z.enum(['Completed', 'Rejected', 'Cancelled']),
});

type CompleteForm = z.infer<typeof completeSchema>;

export default function ExpertConsultationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CompleteForm>({
    resolver: zodResolver(completeSchema),
    defaultValues: {
      expertNotes: '',
      recommendations: '',
      actionStatus: 'Completed',
    },
  });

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
      await acceptConsultationUseCase(id);
      toast.success('Đã nhận yêu cầu tư vấn');
      const data = await getConsultationByIdUseCase(id);
      setConsultation(data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Thao tác thất bại');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmitComplete = async (data: CompleteForm) => {
    setIsSubmitting(true);
    try {
      await completeConsultationUseCase(id, {
        status: data.actionStatus,
        expertNotes: data.expertNotes || null,
        recommendations: data.recommendations || null,
      });
      toast.success(
        data.actionStatus === 'Completed'
          ? 'Đã hoàn thành tư vấn'
          : data.actionStatus === 'Rejected'
          ? 'Đã từ chối tư vấn'
          : 'Đã hủy tư vấn'
      );
      router.push('/expert/consultations');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Thao tác thất bại');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600" />
      </div>
    );
  }

  if (!consultation) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Không tìm thấy yêu cầu tư vấn</p>
        <Link href="/expert/consultations" className="text-green-600 hover:underline mt-4 inline-block">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  const canAccept = consultation.status === 'Pending';
  const canComplete = consultation.status === 'Accepted';

  return (
    <div className="space-y-6 max-w-4xl">
      <Link
        href="/expert/consultations"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800"
      >
        <ArrowLeft className="w-5 h-5" />
        Quay lại hàng chờ
      </Link>

      {/* Header */}
      <div className="bg-white rounded-xl p-8 shadow-sm">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{consultation.subject}</h1>
            <p className="text-sm text-gray-500 mt-1">
              Yêu cầu #{consultation.id} • {new Date(consultation.createdAt).toLocaleString('vi-VN')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <SeverityBadge severity={consultation.severity} />
            <StatusBadge status={consultation.status} />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-4 border-t">
          <div>
            <span className="text-sm text-gray-500">Người dùng</span>
            <p className="font-medium text-gray-800">{consultation.userName}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Cây trồng</span>
            <p className="font-medium text-gray-800">{consultation.plantName}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Chuyên gia phụ trách</span>
            <p className="font-medium text-gray-800">{consultation.expertName || 'Chưa phân công'}</p>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="bg-white rounded-xl p-8 shadow-sm">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Mô tả vấn đề</h2>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-gray-800 whitespace-pre-wrap">{consultation.description}</p>
        </div>
      </div>

      {/* Existing Expert Notes */}
      {consultation.expertNotes && (
        <div className="bg-white rounded-xl p-8 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Ghi chú chuyên gia</h2>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-gray-800 whitespace-pre-wrap">{consultation.expertNotes}</p>
          </div>
        </div>
      )}

      {/* Existing Recommendations */}
      {consultation.recommendations && (
        <div className="bg-white rounded-xl p-8 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Khuyến nghị</h2>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-gray-800 whitespace-pre-wrap">{consultation.recommendations}</p>
          </div>
        </div>
      )}

      {/* Accept Button */}
      {canAccept && (
        <div className="bg-white rounded-xl p-8 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-800">Nhận yêu cầu tư vấn</h2>
              <p className="text-sm text-gray-500 mt-1">
                Bạn sẽ phụ trách xử lý yêu cầu này
              </p>
            </div>
            <button
              onClick={handleAccept}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
            >
              <CheckCircle className="w-5 h-5" />
              {isSubmitting ? 'Đang xử lý...' : 'Nhận yêu cầu'}
            </button>
          </div>
        </div>
      )}

      {/* Complete/Reject Form */}
      {canComplete && (
        <div className="bg-white rounded-xl p-8 shadow-sm">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Xử lý yêu cầu tư vấn</h2>
          <form onSubmit={handleSubmit(onSubmitComplete)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kết quả xử lý <span className="text-red-500">*</span>
              </label>
              <select
                {...register('actionStatus')}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="Completed">Hoàn thành</option>
                <option value="Rejected">Từ chối</option>
                <option value="Cancelled">Hủy</option>
              </select>
              {errors.actionStatus && (
                <p className="text-red-500 text-sm mt-1">{errors.actionStatus.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ghi chú chuyên gia
              </label>
              <textarea
                {...register('expertNotes')}
                rows={4}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Phân tích nguyên nhân, cách xử lý..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Khuyến nghị chăm sóc
              </label>
              <textarea
                {...register('recommendations')}
                rows={4}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Hướng dẫn chăm sóc cây cho người dùng..."
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
              >
                <Send className="w-5 h-5" />
                {isSubmitting ? 'Đang gửi...' : 'Gửi phản hồi'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Read-only status for completed/rejected/cancelled */}
      {!canAccept && !canComplete && (
        <div className="bg-white rounded-xl p-8 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500">
            {consultation.status === 'Completed' && (
              <CheckCircle className="w-6 h-6 text-green-500" />
            )}
            {consultation.status === 'Rejected' && (
              <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
                <span className="text-red-500 text-sm font-bold">✕</span>
              </div>
            )}
            {consultation.status === 'Cancelled' && (
              <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                <span className="text-gray-400 text-sm font-bold">—</span>
              </div>
            )}
            <span className="font-medium">
              {consultation.status === 'Completed'
                ? 'Tư vấn đã hoàn thành'
                : consultation.status === 'Rejected'
                ? 'Tư vấn đã bị từ chối'
                : consultation.status === 'Accepted'
                ? 'Đang chờ xử lý'
                : 'Tư vấn đã bị hủy'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { createConsultationUseCase } from '@/features/consultation/domain/usecases/consultation.usecases';
import { SeverityLevel } from '@/features/consultation/data/models/consultation.model';
import { PageHeader } from '@/components/shared/PageHeader';

const createConsultationSchema = z.object({
  plantId: z.coerce.number().min(1, 'Vui lòng chọn cây trồng'),
  subject: z.string().min(1, 'Vui lòng nhập chủ đề').max(200, 'Chủ đề tối đa 200 ký tự'),
  description: z.string().min(10, 'Mô tả phải có ít nhất 10 ký tự').max(2000, 'Mô tả tối đa 2000 ký tự'),
  severity: z.enum(['Mild', 'Moderate', 'Severe']),
});

type CreateConsultationForm = z.infer<typeof createConsultationSchema>;

interface PlantOption {
  id: number;
  plantName: string;
  speciesName?: string;
}

export default function NewConsultationPage() {
  const router = useRouter();
  const [plants, setPlants] = useState<PlantOption[]>([]);
  const [isLoadingPlants, setIsLoadingPlants] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateConsultationForm>({
    resolver: zodResolver(createConsultationSchema),
    defaultValues: {
      plantId: 0,
      subject: '',
      description: '',
      severity: 'Mild',
    },
  });

  useEffect(() => {
    const fetchPlants = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:52020'}/api/plants`,
          {
            headers: {
              Authorization: `Bearer ${document.cookie.match(/accessToken=([^;]+)/)?.[1] || ''}`,
            },
          }
        );
        const data = await response.json();
        if (data.success && data.data) {
          setPlants(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch plants:', error);
      } finally {
        setIsLoadingPlants(false);
      }
    };

    fetchPlants();
  }, []);

  const onSubmit = async (data: CreateConsultationForm) => {
    setIsSubmitting(true);
    try {
      await createConsultationUseCase({
        plantId: data.plantId,
        subject: data.subject,
        description: data.description,
        severity: data.severity as SeverityLevel,
      });
      toast.success('Đã gửi yêu cầu tư vấn thành công');
      router.push('/consultations');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể gửi yêu cầu tư vấn');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <Link
        href="/consultations"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800"
      >
        <ArrowLeft className="w-5 h-5" />
        Quay lại danh sách
      </Link>

      <PageHeader
        title="Tạo yêu cầu tư vấn"
        description="Gửi yêu cầu tư vấn từ chuyên gia về vấn đề của cây trồng"
      />

      <div className="bg-white rounded-xl p-8 shadow-sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Plant Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cây trồng <span className="text-red-500">*</span>
            </label>
            {isLoadingPlants ? (
              <div className="animate-pulse h-10 bg-gray-200 rounded-lg" />
            ) : (
              <select
                {...register('plantId')}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="">-- Chọn cây trồng --</option>
                {plants.map((plant) => (
                  <option key={plant.id} value={plant.id}>
                    {plant.plantName} {plant.speciesName ? `(${plant.speciesName})` : ''}
                  </option>
                ))}
              </select>
            )}
            {errors.plantId && (
              <p className="text-red-500 text-sm mt-1">{errors.plantId.message}</p>
            )}
          </div>

          {/* Subject */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Chủ đề <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register('subject')}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              placeholder="Ví dụ: Lá cây bị vàng và rụng"
            />
            {errors.subject && (
              <p className="text-red-500 text-sm mt-1">{errors.subject.message}</p>
            )}
          </div>

          {/* Severity */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mức độ nghiêm trọng <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-4">
              {[
                { value: 'Mild', label: 'Nhẹ', color: 'green' },
                { value: 'Moderate', label: 'Trung bình', color: 'yellow' },
                { value: 'Severe', label: 'Nặng', color: 'red' },
              ].map((option) => (
                <label
                  key={option.value}
                  className={`flex items-center gap-2 px-4 py-2 border rounded-lg cursor-pointer transition-colors ${
                    option.color === 'green'
                      ? 'border-green-300 hover:bg-green-50'
                      : option.color === 'yellow'
                      ? 'border-yellow-300 hover:bg-yellow-50'
                      : 'border-red-300 hover:bg-red-50'
                  }`}
                >
                  <input
                    type="radio"
                    {...register('severity')}
                    value={option.value}
                    className="text-green-600 focus:ring-green-500"
                  />
                  <span className="text-sm font-medium text-gray-700">{option.label}</span>
                </label>
              ))}
            </div>
            {errors.severity && (
              <p className="text-red-500 text-sm mt-1">{errors.severity.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mô tả vấn đề <span className="text-red-500">*</span>
            </label>
            <textarea
              {...register('description')}
              rows={6}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              placeholder="Mô tả chi tiết vấn đề bạn đang gặp phải với cây trồng. Bao gồm: triệu chứng, thời gian xuất hiện, điều kiện môi trường..."
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
            )}
            <p className="text-xs text-gray-400 mt-1">
              Tối thiểu 10 ký tự, tối đa 2000 ký tự
            </p>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-4 border-t">
            <Link
              href="/consultations"
              className="px-6 py-3 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 font-semibold"
            >
              Hủy
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
            >
              <Send className="w-5 h-5" />
              {isSubmitting ? 'Đang gửi...' : 'Gửi yêu cầu tư vấn'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

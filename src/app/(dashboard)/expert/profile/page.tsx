'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { User, Save } from 'lucide-react';
import { useAuth } from '@/core/store/auth.store';
import {
  getExpertProfileUseCase,
  updateExpertProfileUseCase,
} from '@/features/expert/domain/usecases/expert.usecases';
import { ExpertProfile } from '@/features/expert/data/models/expert.model';

const profileSchema = z.object({
  description: z.string().max(1000).optional(),
  specialization: z.string().max(200).optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function ExpertProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ExpertProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      description: '',
      specialization: '',
    },
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      try {
        const data = await getExpertProfileUseCase(user.id);
        setProfile(data);
        reset({
          description: data.description || '',
          specialization: data.specialization || '',
        });
      } catch (error) {
        console.error('Failed to fetch profile:', error);
        toast.error('Không thể tải hồ sơ chuyên gia');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [user, reset]);

  const onSubmit = async (data: ProfileForm) => {
    setIsSubmitting(true);
    try {
      const updated = await updateExpertProfileUseCase({
        description: data.description || null,
        specialization: data.specialization || null,
      });
      setProfile(updated);
      reset(data);
      toast.success('Cập nhật hồ sơ thành công');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Cập nhật thất bại');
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

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Hồ sơ chuyên gia</h1>

      {/* Profile Card */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.fullName || 'Expert'}
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : (
              <User className="w-8 h-8 text-green-600" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">{profile?.fullName || 'Chuyên gia'}</h2>
            <p className="text-sm text-gray-500">{profile?.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-yellow-500">★</span>
              <span className="text-sm font-medium">{profile?.averageRating?.toFixed(1) || '0.0'}</span>
              <span className="text-sm text-gray-400">({profile?.ratingCount || 0} đánh giá)</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lĩnh vực chuyên môn
            </label>
            <input
              type="text"
              {...register('specialization')}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              placeholder="Ví dụ: Bệnh cây trồng, Thủy canh, Cây cảnh..."
            />
            {errors.specialization && (
              <p className="text-red-500 text-sm mt-1">{errors.specialization.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mô tả bản thân
            </label>
            <textarea
              {...register('description')}
              rows={5}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              placeholder="Giới thiệu về kinh nghiệm và chuyên môn của bạn..."
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting || !isDirty}
              className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
            >
              <Save className="w-4 h-4" />
              {isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

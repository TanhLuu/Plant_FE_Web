'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { User, Shield, Loader2, Star, Briefcase, FileText, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/core/store/auth.store';
import {
  updateProfileUseCase,
  changePasswordUseCase,
  logoutUseCase,
} from '@/features/auth/domain/usecases/auth.usecases';
import { PageHeader } from '@/components/shared/PageHeader';
import { getExpertProfileUseCase, updateExpertProfileUseCase } from '@/features/expert/domain/usecases/expert.usecases';
import { ExpertProfile } from '@/features/expert/data/models/expert.model';

const profileSchema = z.object({
  fullName: z.string().min(1, 'Họ tên không được để trống').max(100),
  avatarUrl: z.string().url('URL không hợp lệ').nullable().optional().or(z.literal('')),
});

type ProfileForm = z.infer<typeof profileSchema>;

const expertProfileSchema = z.object({
  description: z.string().max(1000).optional(),
  specialization: z.string().max(200).optional(),
});

type ExpertProfileForm = z.infer<typeof expertProfileSchema>;

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
    newPassword: z.string().min(6, 'Mật khẩu mới phải có ít nhất 6 ký tự'),
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmNewPassword'],
  });

type PasswordForm = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const router = useRouter();
  const { user, setUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'expert' | 'security'>('profile');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [expertProfile, setExpertProfile] = useState<ExpertProfile | null>(null);
  const [isLoadingExpert, setIsLoadingExpert] = useState(false);
  const [isUpdatingExpert, setIsUpdatingExpert] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName || '',
      avatarUrl: user?.avatarUrl || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
    reset: resetPassword,
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  const {
    register: registerExpert,
    handleSubmit: handleSubmitExpert,
    formState: { errors: expertErrors },
    reset: resetExpert,
  } = useForm<ExpertProfileForm>({
    resolver: zodResolver(expertProfileSchema),
    defaultValues: {
      description: '',
      specialization: '',
    },
  });

  const isTrueExpert = user?.role === 'expert';

  useEffect(() => {
    if (isTrueExpert) {
      const fetchExpertProfile = async () => {
        setIsLoadingExpert(true);
        try {
          const data = await getExpertProfileUseCase(user!.id);
          setExpertProfile(data);
          resetExpert({
            description: data.description || '',
            specialization: data.specialization || '',
          });
        } catch (error) {
          console.error('Failed to fetch expert profile:', error);
        } finally {
          setIsLoadingExpert(false);
        }
      };
      fetchExpertProfile();
    }
  }, [user, isTrueExpert, resetExpert]);

  const onUpdateProfile = async (data: ProfileForm) => {
    setIsUpdatingProfile(true);
    try {
      const updated = await updateProfileUseCase({
        fullName: data.fullName,
        avatarUrl: data.avatarUrl || null,
      });
      setUser(updated);
      toast.success('Cập nhật hồ sơ thành công');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Cập nhật thất bại');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const onUpdateExpertProfile = async (data: ExpertProfileForm) => {
    setIsUpdatingExpert(true);
    try {
      const updated = await updateExpertProfileUseCase({
        description: data.description || null,
        specialization: data.specialization || null,
      });
      setExpertProfile(updated);
      resetExpert(data);
      toast.success('Cập nhật hồ sơ chuyên gia thành công');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Cập nhật thất bại');
    } finally {
      setIsUpdatingExpert(false);
    }
  };

  const onChangePassword = async (data: PasswordForm) => {
    setIsChangingPassword(true);
    try {
      await changePasswordUseCase({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success('Đổi mật khẩu thành công. Vui lòng đăng nhập lại.');
      await logoutUseCase();
      logout();
      router.push('/auth/login');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Đổi mật khẩu thất bại');
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader title="Tài khoản" description="Quản lý thông tin hồ sơ và bảo mật" />

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 text-sm rounded-md transition-colors ${
            activeTab === 'profile'
              ? 'bg-white text-green-700 font-semibold shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          <User className="w-4 h-4" />
          Hồ sơ
        </button>
        {user?.role === 'expert' && (
          <button
            onClick={() => setActiveTab('expert')}
            className={`flex items-center gap-2 px-4 py-2 text-sm rounded-md transition-colors ${
              activeTab === 'expert'
                ? 'bg-white text-green-700 font-semibold shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Chuyên gia
          </button>
        )}
        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 px-4 py-2 text-sm rounded-md transition-colors ${
            activeTab === 'security'
              ? 'bg-white text-green-700 font-semibold shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          <Shield className="w-4 h-4" />
          Bảo mật
        </button>
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <form onSubmit={handleSubmitProfile(onUpdateProfile)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Họ và tên <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...registerProfile('fullName')}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Nhập họ và tên"
              />
              {profileErrors.fullName && (
                <p className="text-red-500 text-sm mt-1">{profileErrors.fullName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-3 py-2 border rounded-lg bg-gray-50 text-gray-500"
              />
              <p className="text-xs text-gray-400 mt-1">Email không thể thay đổi</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Avatar URL
              </label>
              <input
                type="text"
                {...registerProfile('avatarUrl')}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="https://example.com/avatar.jpg"
              />
              {profileErrors.avatarUrl && (
                <p className="text-red-500 text-sm mt-1">{profileErrors.avatarUrl.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Vai trò
              </label>
              <input
                type="text"
                value={user?.role === 'admin' ? 'Quản trị viên' : user?.role === 'expert' ? 'Chuyên gia' : 'Người dùng'}
                disabled
                className="w-full px-3 py-2 border rounded-lg bg-gray-50 text-gray-500"
              />
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={isUpdatingProfile}
                className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {isUpdatingProfile ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang lưu...
                  </>
                ) : (
                  'Lưu thay đổi'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Expert Tab */}
      {activeTab === 'expert' && isTrueExpert && (
        <>
          {isLoadingExpert ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-green-600" />
            </div>
          ) : expertProfile ? (
            <>
              {/* Expert Info Card */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center overflow-hidden">
                    {expertProfile.avatarUrl ? (
                      <img
                        src={expertProfile.avatarUrl}
                        alt={expertProfile.fullName || 'Expert'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-10 h-10 text-green-600" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">{expertProfile.fullName || 'Chuyên gia'}</h2>
                    <div className="flex items-center gap-1 text-gray-500 text-sm mt-0.5">
                      <Mail className="w-4 h-4" />
                      <span>{expertProfile.email || 'Không có email'}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            className={
                              i < Math.round(expertProfile.averageRating || 0)
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-gray-300'
                            }
                          />
                        ))}
                      </div>
                      <span className="text-sm font-semibold">{(expertProfile.averageRating || 0).toFixed(1)}</span>
                      <span className="text-sm text-gray-400">({expertProfile.ratingCount || 0} đánh giá)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expert Profile Form */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-green-600" />
                  Cập nhật hồ sơ chuyên gia
                </h3>
                <form onSubmit={handleSubmitExpert(onUpdateExpertProfile)} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Lĩnh vực chuyên môn
                    </label>
                    <input
                      type="text"
                      {...registerExpert('specialization')}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Ví dụ: Bệnh cây trồng, Thủy canh, Cây cảnh..."
                    />
                    {expertErrors.specialization && (
                      <p className="text-red-500 text-sm mt-1">{expertErrors.specialization.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mô tả bản thân
                    </label>
                    <textarea
                      {...registerExpert('description')}
                      rows={5}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Giới thiệu về kinh nghiệm và chuyên môn của bạn..."
                    />
                    {expertErrors.description && (
                      <p className="text-red-500 text-sm mt-1">{expertErrors.description.message}</p>
                    )}
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      type="submit"
                      disabled={isUpdatingExpert}
                      className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                    >
                      {isUpdatingExpert ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Đang lưu...
                        </>
                      ) : (
                        'Lưu thay đổi'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-xl p-6 shadow-sm text-center">
              <p className="text-gray-500">Không thể tải hồ sơ chuyên gia. Vui lòng thử lại sau.</p>
            </div>
          )}
        </>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Đổi mật khẩu</h3>
          <form onSubmit={handleSubmitPassword(onChangePassword)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mật khẩu hiện tại <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                {...registerPassword('currentPassword')}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Nhập mật khẩu hiện tại"
              />
              {passwordErrors.currentPassword && (
                <p className="text-red-500 text-sm mt-1">{passwordErrors.currentPassword.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mật khẩu mới <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                {...registerPassword('newPassword')}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
              />
              {passwordErrors.newPassword && (
                <p className="text-red-500 text-sm mt-1">{passwordErrors.newPassword.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Xác nhận mật khẩu mới <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                {...registerPassword('confirmNewPassword')}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Nhập lại mật khẩu mới"
              />
              {passwordErrors.confirmNewPassword && (
                <p className="text-red-500 text-sm mt-1">{passwordErrors.confirmNewPassword.message}</p>
              )}
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
              Sau khi đổi mật khẩu thành công, bạn sẽ cần đăng nhập lại.
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isChangingPassword}
                className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {isChangingPassword ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang xử lý...
                  </>
                ) : (
                  'Đổi mật khẩu'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

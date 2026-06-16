'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Cookies from 'js-cookie';
import { toast } from 'sonner';
import {
  Loader2,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ShieldCheck,
  Leaf,
  Sparkles,
  BarChart3,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { loginUseCase } from '@/features/auth/domain/usecases/auth.usecases';
import { useAuth } from '@/core/store/auth.store';
import { AUTH_COOKIES } from '@/core/constants';

const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
});

type LoginForm = z.infer<typeof loginSchema>;

const features = [
  {
    icon: Users,
    title: 'Quản lý tư vấn',
    desc: 'Xem và xử lý các yêu cầu tư vấn từ người dùng',
  },
  {
    icon: BarChart3,
    title: 'Phân tích AI',
    desc: 'Theo dõi thống kê và lịch chăm sóc được đề xuất bởi AI',
  },
  {
    icon: ShieldCheck,
    title: 'Quản trị hệ thống',
    desc: 'Quản lý người dùng, chuyên gia và các chỉ số tổng quan',
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const response = await loginUseCase(data);

      if (!response?.user) {
        toast.error('Phản hồi đăng nhập không hợp lệ từ máy chủ');
        return;
      }

      const role = (response.user.role || '').toLowerCase();
      if (role !== 'admin' && role !== 'expert') {
        toast.error('Tài khoản này không có quyền truy cập trang quản trị');
        Cookies.remove(AUTH_COOKIES.accessToken);
        Cookies.remove(AUTH_COOKIES.refreshToken);
        return;
      }

      login(response.user);
      toast.success('Đăng nhập thành công!');
      router.push('/dashboard');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Đăng nhập thất bại');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* LEFT PANEL - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700">
        {/* Decorative pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-emerald-200 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-teal-200 rounded-full blur-3xl" />
        </div>

        {/* Decorative leaves pattern */}
        <svg
          className="absolute top-0 right-0 w-96 h-96 text-white/5"
          viewBox="0 0 200 200"
          fill="currentColor"
        >
          <path d="M40,-65.5C50.9,-58.5,58.7,-46.4,64.7,-33.2C70.7,-20,74.9,-5.7,73.4,8.4C71.9,22.6,64.6,36.6,54.1,46.6C43.5,56.5,29.6,62.4,15,65.4C0.3,68.5,-15.1,68.7,-28.7,63.4C-42.3,58.1,-54.2,47.3,-62.4,33.9C-70.6,20.5,-75.1,4.4,-72.8,-10.7C-70.5,-25.9,-61.4,-40.1,-49.1,-47.7C-36.8,-55.3,-21.3,-56.4,-6.3,-60.5C8.7,-64.6,29.1,-72.5,40,-65.5Z" transform="translate(100 100)" />
        </svg>

        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-xl border border-white/20">
              <Leaf className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">PlantCare</h1>
              <p className="text-xs text-white/80 uppercase tracking-wider">Admin Console</p>
            </div>
          </div>

          {/* Center content */}
          <div className="space-y-8 max-w-md">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/15 backdrop-blur-sm border border-white/20 rounded-full text-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hệ thống quản trị thông minh với AI</span>
            </div>

            <h2 className="text-4xl xl:text-5xl font-bold leading-tight">
              Chăm sóc cây trồng
              <br />
              <span className="text-emerald-200">thông minh hơn</span>
            </h2>

            <p className="text-lg text-white/85 leading-relaxed">
              Nền tảng quản lý toàn diện giúp Admin và Chuyên gia xử lý tư vấn,
              theo dõi sức khỏe cây trồng và đưa ra quyết định dựa trên dữ liệu AI.
            </p>

            <div className="space-y-4 pt-4">
              {features.map((f) => (
                <div key={f.title} className="flex items-start gap-3">
                  <div className="p-1.5 bg-white/20 rounded-lg flex-shrink-0 mt-0.5">
                    <f.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{f.title}</h3>
                    <p className="text-sm text-white/75">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center gap-6 text-sm text-white/70">
            <span>© 2026 PlantCare</span>
            <span>•</span>
            <span>v1.0.0</span>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL - Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="p-2 bg-green-600 rounded-xl">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">PlantCare</h1>
              <p className="text-xs text-gray-500 uppercase">Admin Console</p>
            </div>
          </div>

          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium mb-4">
              <ShieldCheck className="w-3.5 h-3.5" />
              Khu vực bảo mật
            </div>
            <h2 className="text-3xl font-bold text-gray-900">Đăng nhập</h2>
            <p className="text-gray-500 mt-2">
              Chào mừng trở lại! Vui lòng đăng nhập để tiếp tục.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400 w-[18px] h-[18px]" />
                <input
                  id="email"
                  {...register('email')}
                  type="email"
                  autoComplete="email"
                  className={`w-full pl-11 pr-4 py-3 bg-gray-50 border rounded-xl text-gray-900 placeholder-gray-400 transition-all focus:outline-none focus:ring-2 focus:bg-white ${
                    errors.email
                      ? 'border-red-300 focus:ring-red-200 focus:border-red-400'
                      : 'border-gray-200 focus:ring-green-100 focus:border-green-500'
                  }`}
                  placeholder="admin@plantcare.vn"
                />
              </div>
              {errors.email && (
                <p className="text-red-500 text-sm mt-1.5 flex items-center gap-1">
                  <span className="inline-block w-1 h-1 bg-red-500 rounded-full" />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400" />
                <input
                  id="password"
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`w-full pl-11 pr-12 py-3 bg-gray-50 border rounded-xl text-gray-900 placeholder-gray-400 transition-all focus:outline-none focus:ring-2 focus:bg-white ${
                    errors.password
                      ? 'border-red-300 focus:ring-red-200 focus:border-red-400'
                      : 'border-gray-200 focus:ring-green-100 focus:border-green-500'
                  }`}
                  placeholder="Nhập mật khẩu của bạn"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-sm mt-1.5 flex items-center gap-1">
                  <span className="inline-block w-1 h-1 bg-red-500 rounded-full" />
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Remember + forgot */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer text-gray-600">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                Ghi nhớ đăng nhập
              </label>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  toast.info('Vui lòng liên hệ quản trị viên để đặt lại mật khẩu');
                }}
                className="text-green-600 hover:text-green-700 font-medium"
              >
                Quên mật khẩu?
              </a>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-xl font-semibold shadow-lg shadow-green-600/20 hover:shadow-xl hover:shadow-green-600/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Đang đăng nhập...
                </>
              ) : (
                <>
                  Đăng nhập
                  <CheckCircle2 className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Notice */}
          <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="flex gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-amber-900">Khu vực hạn chế</h4>
                <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                  Trang này chỉ dành cho <strong>Admin</strong> và <strong>Chuyên gia</strong>.
                  Tài khoản được cấp bởi quản trị viên hệ thống. Mọi hoạt động đều được ghi log.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

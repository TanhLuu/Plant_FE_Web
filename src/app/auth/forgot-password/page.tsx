'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  Loader2,
  Mail,
  Lock,
  ShieldCheck,
  Leaf,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';
import { forgotPasswordUseCase, resetPasswordUseCase } from '@/features/auth/domain/usecases/auth.usecases';

const forgotSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
});

const resetSchema = z.object({
  code: z.string().length(6, 'Mã xác thực phải có 6 chữ số'),
  newPassword: z
    .string()
    .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
    .regex(/[A-Z]/, 'Phải có ít nhất 1 chữ hoa')
    .regex(/[a-z]/, 'Phải có ít nhất 1 chữ thường')
    .regex(/[0-9]/, 'Phải có ít nhất 1 số')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Phải có ít nhất 1 ký tự đặc biệt'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Mật khẩu xác nhận không khớp',
  path: ['confirmPassword'],
});

type ForgotForm = z.infer<typeof forgotSchema>;
type ResetForm = z.infer<typeof resetSchema>;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const {
    register: registerForgot,
    handleSubmit: handleForgotSubmit,
    formState: { errors: forgotErrors },
  } = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
  });

  const {
    register: registerReset,
    handleSubmit: handleResetSubmit,
    formState: { errors: resetErrors },
    reset: resetResetForm,
  } = useForm<ResetForm>({
    resolver: zodResolver(resetSchema),
  });

  // Reset form when step changes
  useEffect(() => {
    if (step === 'reset') {
      resetResetForm();
    }
  }, [step, resetResetForm]);

  const onSubmitEmail = async (data: ForgotForm) => {
    setIsLoading(true);
    try {
      await forgotPasswordUseCase(data.email);
      setEmail(data.email);
      setStep('reset');
      toast.success('Mã xác thực đã được gửi đến email của bạn!');
      setCountdown(60);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gửi mã thất bại');
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmitReset = async (data: ResetForm) => {
    setIsLoading(true);
    try {
      await resetPasswordUseCase({
        email,
        code: data.code,
        newPassword: data.newPassword,
      });
      toast.success('Đặt lại mật khẩu thành công!');
      router.push('/auth/login');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Đặt lại mật khẩu thất bại');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;
    try {
      await forgotPasswordUseCase(email);  // Dùng forgotPassword thay vì resendVerificationCode
      toast.success('Mã xác thực mới đã được gửi!');
      setCountdown(60);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gửi lại mã thất bại');
    }
  };

  // Countdown effect
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* LEFT PANEL - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-emerald-200 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-teal-200 rounded-full blur-3xl" />
        </div>

        <svg
          className="absolute top-0 right-0 w-96 h-96 text-white/5"
          viewBox="0 0 200 200"
          fill="currentColor"
        >
          <path d="M40,-65.5C50.9,-58.5,58.7,-46.4,64.7,-33.2C70.7,-20,74.9,-5.7,73.4,8.4C71.9,22.6,64.6,36.6,54.1,46.6C43.5,56.5,29.6,62.4,15,65.4C0.3,68.5,-15.1,68.7,-28.7,63.4C-42.3,58.1,-54.2,47.3,-62.4,33.9C-70.6,20.5,-75.1,4.4,-72.8,-10.7C-70.5,-25.9,-61.4,-40.1,-49.1,-47.7C-36.8,-55.3,-21.3,-56.4,-6.3,-60.5C8.7,-64.6,29.1,-72.5,40,-65.5Z" transform="translate(100 100)" />
        </svg>

        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-xl border border-white/20">
              <Leaf className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">PlantCare</h1>
              <p className="text-xs text-white/80 uppercase tracking-wider">Admin Console</p>
            </div>
          </div>

          <div className="space-y-8 max-w-md">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/15 backdrop-blur-sm border border-white/20 rounded-full text-sm">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Bảo mật tài khoản của bạn</span>
            </div>

            <h2 className="text-4xl xl:text-5xl font-bold leading-tight">
              Khôi phục
              <br />
              <span className="text-emerald-200">mật khẩu</span>
            </h2>

            <p className="text-lg text-white/85 leading-relaxed">
              Nhập email đã đăng ký và chúng tôi sẽ gửi cho bạn mã xác thực để đặt lại mật khẩu một cách an toàn.
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm text-white/70">
            <span>© 2026 PlantCare</span>
            <span>•</span>
            <span>v1.0.0</span>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL - Form */}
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

          <button
            onClick={() => router.push('/auth/login')}
            className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại đăng nhập
          </button>

          {step === 'email' ? (
            <>
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium mb-4">
                  <KeyRound className="w-3.5 h-3.5" />
                  Khôi phục mật khẩu
                </div>
                <h2 className="text-3xl font-bold text-gray-900">Quên mật khẩu?</h2>
                <p className="text-gray-500 mt-2">
                  Không sao cả! Nhập email của bạn và chúng tôi sẽ gửi mã xác thực.
                </p>
              </div>

              <form onSubmit={handleForgotSubmit(onSubmitEmail)} className="space-y-5">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400" />
                    <input
                      id="email"
                      {...registerForgot('email')}
                      type="email"
                      autoComplete="email"
                      className={`w-full pl-11 pr-4 py-3 bg-gray-50 border rounded-xl text-gray-900 placeholder-gray-400 transition-all focus:outline-none focus:ring-2 focus:bg-white ${
                        forgotErrors.email
                          ? 'border-red-300 focus:ring-red-200 focus:border-red-400'
                          : 'border-gray-200 focus:ring-green-100 focus:border-green-500'
                      }`}
                      placeholder="admin@plantcare.vn"
                    />
                  </div>
                  {forgotErrors.email && (
                    <p className="text-red-500 text-sm mt-1.5">{forgotErrors.email.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-xl font-semibold shadow-lg shadow-green-600/20 hover:shadow-xl hover:shadow-green-600/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Đang gửi mã...
                    </>
                  ) : (
                    <>
                      Gửi mã xác thực
                      <CheckCircle2 className="w-5 h-5" />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium mb-4">
                  <KeyRound className="w-3.5 h-3.5" />
                  Nhập mã xác thực
                </div>
                <h2 className="text-3xl font-bold text-gray-900">Đặt lại mật khẩu</h2>
                <p className="text-gray-500 mt-2">
                  Chúng tôi đã gửi mã 6 chữ số đến <span className="font-medium text-gray-700">{email}</span>
                </p>
              </div>

              <form onSubmit={handleResetSubmit(onSubmitReset)} className="space-y-5">
                <div>
                  <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Mã xác thực
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400" />
                    <input
                      id="verification-code"
                      key="code-input"
                      {...registerReset('code')}
                      type="text"
                      maxLength={6}
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete="off"
                      className={`w-full pl-11 pr-4 py-3 bg-gray-50 border rounded-xl text-gray-900 placeholder-gray-400 transition-all focus:outline-none focus:ring-2 focus:bg-white text-center text-2xl tracking-[0.5em] font-mono ${
                        resetErrors.code
                          ? 'border-red-300 focus:ring-red-200 focus:border-red-400'
                          : 'border-gray-200 focus:ring-green-100 focus:border-green-500'
                      }`}
                      placeholder="• • • • • •"
                    />
                  </div>
                  {resetErrors.code && (
                    <p className="text-red-500 text-sm mt-1.5">{resetErrors.code.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Mật khẩu mới
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400" />
                    <input
                      id="newPassword"
                      {...registerReset('newPassword')}
                      type="password"
                      autoComplete="new-password"
                      className={`w-full pl-11 pr-4 py-3 bg-gray-50 border rounded-xl text-gray-900 placeholder-gray-400 transition-all focus:outline-none focus:ring-2 focus:bg-white ${
                        resetErrors.newPassword
                          ? 'border-red-300 focus:ring-red-200 focus:border-red-400'
                          : 'border-gray-200 focus:ring-green-100 focus:border-green-500'
                      }`}
                      placeholder="Mật khẩu mới"
                    />
                  </div>
                  {resetErrors.newPassword && (
                    <p className="text-red-500 text-sm mt-1.5">{resetErrors.newPassword.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Xác nhận mật khẩu
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400" />
                    <input
                      id="confirmPassword"
                      {...registerReset('confirmPassword')}
                      type="password"
                      autoComplete="new-password"
                      className={`w-full pl-11 pr-4 py-3 bg-gray-50 border rounded-xl text-gray-900 placeholder-gray-400 transition-all focus:outline-none focus:ring-2 focus:bg-white ${
                        resetErrors.confirmPassword
                          ? 'border-red-300 focus:ring-red-200 focus:border-red-400'
                          : 'border-gray-200 focus:ring-green-100 focus:border-green-500'
                      }`}
                      placeholder="Nhập lại mật khẩu mới"
                    />
                  </div>
                  {resetErrors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1.5">{resetErrors.confirmPassword.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-xl font-semibold shadow-lg shadow-green-600/20 hover:shadow-xl hover:shadow-green-600/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Đang đặt lại mật khẩu...
                    </>
                  ) : (
                    <>
                      Đặt lại mật khẩu
                      <CheckCircle2 className="w-5 h-5" />
                    </>
                  )}
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={countdown > 0}
                    className="text-sm text-green-600 hover:text-green-700 font-medium disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {countdown > 0 ? `Gửi lại mã sau ${countdown}s` : 'Gửi lại mã xác thực'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

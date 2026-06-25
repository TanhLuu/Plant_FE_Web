'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, MessageSquare, Bell, Settings, LogOut, Leaf, Sprout, AlertCircle } from 'lucide-react';
import { useAuth } from '@/core/store/auth.store';
import { NotificationBell } from '@/components/NotificationBell';
import { NotificationProvider } from '@/core/store/notification.store';
import { logoutUseCase } from '@/features/auth/domain/usecases/auth.usecases';
import { toast } from 'sonner';
import { UserRole } from '@/core/constants';

const adminNavigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['admin'] as UserRole[] },
  { name: 'Quản lý tư vấn', href: '/consultations', icon: MessageSquare, roles: ['admin', 'expert'] as UserRole[] },
  { name: 'Quản lý loài cây', href: '/species', icon: Sprout, roles: ['admin'] as UserRole[] },
  { name: 'Quản lý triệu chứng', href: '/symptoms', icon: AlertCircle, roles: ['admin'] as UserRole[] },
  { name: 'Thông báo', href: '/notifications', icon: Bell, roles: ['admin', 'expert'] as UserRole[] },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    if (!isLoading && user && user.role !== 'admin' && user.role !== 'expert') {
      toast.error('Bạn không có quyền truy cập trang quản trị');
      logout();
      router.push('/auth/login');
    }
  }, [isAuthenticated, isLoading, user, router, logout]);

  const handleLogout = async () => {
    try {
      await logoutUseCase();
      logout();
      toast.success('Đăng xuất thành công!');
      router.push('/auth/login');
    } catch {
      toast.error('Đăng xuất thất báo');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user || (user.role !== 'admin' && user.role !== 'expert')) {
    return null;
  }

  const visibleNavigation = adminNavigation.filter((item) =>
    item.roles.includes(user.role as UserRole)
  );

  return (
    <NotificationProvider>
    <div className="min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-600 rounded-lg">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-green-700">PlantCare</h1>
                <p className="text-xs text-gray-500 uppercase">
                  {user.role === 'admin' ? 'Quản trị viên' : 'Chuyên gia'}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {visibleNavigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-green-50 text-green-700 font-semibold'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Bottom */}
          <div className="p-4 border-t space-y-2">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Đăng xuất
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        {/* Header */}
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Chào mừng, {user.fullName}
            </h2>
            <p className="text-gray-500">
              {new Date().toLocaleDateString('vi-VN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <NotificationBell />
            <Link href="/profile" className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Settings className="w-5 h-5" />
            </Link>
          </div>
        </header>

        {children}
      </div>
    </div>
    </NotificationProvider>
  );
}

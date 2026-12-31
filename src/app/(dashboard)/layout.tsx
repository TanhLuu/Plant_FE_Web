'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Settings,
  LogOut,
  Leaf,
  Sprout,
  AlertCircle,
  Users,
  FileText,
  Star,
} from 'lucide-react';
import { useAuth } from '@/core/store/auth.store';
import { logoutUseCase } from '@/features/auth/domain/usecases/auth.usecases';
import { toast } from 'sonner';
import { UserRole } from '@/core/constants';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const navigation: NavItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'expert'] },

  { name: 'Quản lý loài cây', href: '/species', icon: Sprout, roles: ['admin'] },
  { name: 'Quản lý triệu chứng', href: '/symptoms', icon: AlertCircle, roles: ['admin'] },
  { name: 'Quản lý người dùng', href: '/admin/users', icon: Users, roles: ['admin'] },
  { name: 'Tư vấn', href: '/expert/consultations', icon: FileText, roles: ['admin', 'expert'] },
  { name: 'Đánh giá', href: '/admin/ratings', icon: Star, roles: ['admin'] },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  const isAllowed =
    user?.role === 'admin' ||
    (!pathname.startsWith('/admin') &&
      navigation.every(
        (item) => !pathname.startsWith(item.href) || item.roles.includes(user?.role as UserRole)
      ));

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    if (!isLoading && user && user.role !== 'admin' && user.role !== 'expert') {
      toast.error('Bạn không có quyền truy cập trang quản trị');
      logout();
      router.push('/auth/login');
    } else if (!isLoading && !isAllowed) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, isLoading, isAllowed, user, router, logout]);

  const handleLogout = async () => {
    try {
      await logoutUseCase();
    } catch {
      // API failed, but still logout locally
    } finally {
      logout();
      toast.success('Đăng xuất thành công!');
      router.push('/auth/login');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600" />
      </div>
    );
  }

  if (!isAuthenticated || !user || (user.role !== 'admin' && user.role !== 'expert') || !isAllowed) {
    return null;
  }

  const visibleNavigation = navigation.filter((item) =>
    item.roles.includes(user.role as UserRole)
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg z-40">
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
          <nav className="flex-1 p-4 space-y-1">
            {visibleNavigation.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/dashboard' && pathname.startsWith(item.href));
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
            <Link
              href="/profile"
              className="flex items-center gap-3 w-full px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5" />
              Tài khoản
            </Link>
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
      <div className="ml-64">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white border-b px-8 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Chào mừng, {user.fullName}
            </h2>
          </div>
          <div className="flex items-center gap-2">
          </div>
        </header>

        {/* Page content */}
        <main className="p-8">{children}</main>
      </div>
    </div>
  );
}

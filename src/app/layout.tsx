import type { Metadata } from 'next';
import { AuthProvider } from '@/core/store/auth.store';
import { ToasterProvider } from '@/components/providers/toaster-provider';
import './globals.css';

export const metadata: Metadata = {
  title: 'PlantCare Admin - Đăng nhập',
  description: 'Hệ thống quản trị PlantCare dành cho Admin và Chuyên gia',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body>
        <AuthProvider>
          <ToasterProvider />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}

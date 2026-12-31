'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  MessageSquare,
  CheckCircle,
  AlertTriangle,
  Sprout,
  FileText,
  Clock,
  ArrowRight,
  Star,
} from 'lucide-react';
import { getAdminStatsUseCase, getAdminPendingCountUseCase } from '@/features/dashboard/domain/usecases/dashboard.usecases';
import { getAllRequestsUseCase } from '@/features/consultation/domain/usecases/consultation.usecases';
import { useAuth } from '@/core/store/auth.store';
import { AdminStats } from '@/features/dashboard/data/models/dashboard.model';
import { Consultation } from '@/features/consultation/data/models/consultation.model';
import { StatusBadge } from '@/components/shared/StatusBadge';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [recentConsultations, setRecentConsultations] = useState<Consultation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const isAdmin = user?.role === 'admin';
  const isExpert = user?.role === 'expert';

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (isAdmin) {
          const [statsData, pending] = await Promise.all([
            getAdminStatsUseCase(),
            getAdminPendingCountUseCase(),
          ]);
          setStats(statsData);
          setPendingCount(pending);
        }

        if (isExpert) {
          const requests = await getAllRequestsUseCase();
          setRecentConsultations(requests.slice(0, 5));

          const pending = requests.filter((c) => c.status === 'Pending').length;
          const accepted = requests.filter((c) => c.status === 'Accepted').length;
          const completed = requests.filter((c) => c.status === 'Completed').length;
          const rejected = requests.filter((c) => c.status === 'Rejected' || c.status === 'Cancelled').length;

          setPendingCount(pending);
          setStats({
            totalUsers: 0,
            totalConsultations: requests.length,
            totalPlants: 0,
            pendingConsultations: pending,
            resolvedConsultations: completed,
            activeExperts: accepted,
            totalExperts: 0,
          });
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [isAdmin, isExpert]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600" />
      </div>
    );
  }

  const adminStatCards = [
    {
      title: 'Tổng người dùng',
      value: stats?.totalUsers ?? 0,
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Tổng cây trồng',
      value: stats?.totalPlants ?? 0,
      icon: Sprout,
      color: 'text-green-500',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Tư vấn đang chờ',
      value: pendingCount,
      icon: AlertTriangle,
      color: pendingCount > 0 ? 'text-red-500' : 'text-yellow-500',
      bgColor: pendingCount > 0 ? 'bg-red-50' : 'bg-yellow-50',
      highlight: pendingCount > 0,
    },
    {
      title: 'Tổng tư vấn',
      value: stats?.totalConsultations ?? 0,
      icon: MessageSquare,
      color: 'text-indigo-500',
      bgColor: 'bg-indigo-50',
    },
    {
      title: 'Đã giải quyết',
      value: stats?.resolvedConsultations ?? 0,
      icon: CheckCircle,
      color: 'text-green-500',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Chuyên gia hoạt động',
      value: stats?.activeExperts ?? 0,
      icon: Users,
      color: 'text-pink-500',
      bgColor: 'bg-pink-50',
    },
  ];

  const expertStatCards = [
    {
      title: 'Yêu cầu chờ xử lý',
      value: pendingCount,
      icon: AlertTriangle,
      color: pendingCount > 0 ? 'text-red-500' : 'text-yellow-500',
      bgColor: pendingCount > 0 ? 'bg-red-50' : 'bg-yellow-50',
      highlight: pendingCount > 0,
    },
    {
      title: 'Đang xử lý',
      value: stats?.activeExperts ?? 0,
      icon: Clock,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Đã hoàn thành',
      value: stats?.resolvedConsultations ?? 0,
      icon: CheckCircle,
      color: 'text-green-500',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Tổng yêu cầu',
      value: stats?.totalConsultations ?? 0,
      icon: MessageSquare,
      color: 'text-indigo-500',
      bgColor: 'bg-indigo-50',
    },
  ];

  const statCards = isAdmin ? adminStatCards : expertStatCards;

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className={`bg-white rounded-xl p-6 shadow-sm ${stat.highlight ? 'ring-2 ring-red-200' : ''}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{stat.value}</p>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-lg`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Expert: Quick Links */}
      {isExpert && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            href="/expert/consultations"
            className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-50 rounded-lg">
                  <MessageSquare className="w-6 h-6 text-indigo-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Tư vấn</h3>
                  <p className="text-sm text-gray-500">Xem yêu cầu tư vấn</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-green-600 transition-colors" />
            </div>
          </Link>
          <Link
            href="/expert/ratings"
            className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-yellow-50 rounded-lg">
                  <Star className="w-6 h-6 text-yellow-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Đánh giá</h3>
                  <p className="text-sm text-gray-500">Xem đánh giá của khách hàng</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-green-600 transition-colors" />
            </div>
          </Link>
        </div>
      )}

      {/* Admin: Quick Links */}
      {isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            href="/expert/consultations"
            className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-50 rounded-lg">
                  <MessageSquare className="w-6 h-6 text-indigo-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Tư vấn</h3>
                  <p className="text-sm text-gray-500">Xem tất cả yêu cầu</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-green-600 transition-colors" />
            </div>
          </Link>
          <Link
            href="/species"
            className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-50 rounded-lg">
                  <Sprout className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Loài cây</h3>
                  <p className="text-sm text-gray-500">Quản lý danh mục</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-green-600 transition-colors" />
            </div>
          </Link>
          <Link
            href="/symptoms"
            className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-yellow-50 rounded-lg">
                  <FileText className="w-6 h-6 text-yellow-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Triệu chứng</h3>
                  <p className="text-sm text-gray-500">Quản lý danh mục</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-green-600 transition-colors" />
            </div>
          </Link>
        </div>
      )}

      {/* Expert: Recent Requests */}
      {isExpert && recentConsultations.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm">
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-lg font-bold text-gray-800">Yêu cầu gần đây</h2>
            <Link
              href="/expert/consultations"
              className="text-sm text-green-600 hover:text-green-700 font-medium"
            >
              Xem tất cả →
            </Link>
          </div>
          <div className="divide-y">
            {recentConsultations.map((c) => (
              <Link
                key={c.id}
                href={`/expert/consultations/${c.id}`}
                className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-medium text-gray-800">{c.subject}</h3>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {c.userName} • {c.plantName} • {new Date(c.createdAt).toLocaleDateString('vi-VN')}
                  </p>
                </div>
                {c.status === 'Pending' && (
                  <span className="text-sm text-blue-600 font-medium">Nhận →</span>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

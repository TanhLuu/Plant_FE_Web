'use client';

import { useEffect, useState } from 'react';
import { Users, MessageSquare, CheckCircle, Activity, AlertTriangle } from 'lucide-react';
import { getAdminStatsUseCase } from '@/features/notification/domain/usecases/notification.usecases';
import { AdminStats } from '@/features/notification/data/models/notification.model';

export default function DashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsData = await getAdminStatsUseCase();
        setStats(statsData);
      } catch (error) {
        console.error('Failed to fetch admin stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  const statCards = [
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
      icon: Activity,
      color: 'text-green-500',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Tư vấn đang chờ',
      value: stats?.pendingConsultations ?? 0,
      icon: AlertTriangle,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-50',
    },
    {
      title: 'Tư vấn đã giải quyết',
      value: stats?.resolvedConsultations ?? 0,
      icon: CheckCircle,
      color: 'text-purple-500',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Tổng tư vấn',
      value: stats?.totalConsultations ?? 0,
      icon: MessageSquare,
      color: 'text-indigo-500',
      bgColor: 'bg-indigo-50',
    },
    {
      title: 'Chuyên gia hoạt động',
      value: stats?.activeExperts ?? 0,
      icon: Users,
      color: 'text-pink-500',
      bgColor: 'bg-pink-50',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat) => (
          <div key={stat.title} className="bg-white rounded-xl p-6 shadow-sm">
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
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { toast } from 'sonner';
import {
  getNotificationsUseCase,
  markAsReadUseCase,
  markAllAsReadUseCase,
} from '@/features/notification/domain/usecases/notification.usecases';
import { Notification } from '@/features/notification/data/models/notification.model';

const TYPE_COLORS: Record<string, string> = {
  WateringReminder: 'bg-blue-100 text-blue-700',
  FertilizingReminder: 'bg-yellow-100 text-yellow-700',
  ConsultationResponse: 'bg-green-100 text-green-700',
  AIAnalysisComplete: 'bg-purple-100 text-purple-700',
  ExpertAdvice: 'bg-indigo-100 text-indigo-700',
  System: 'bg-gray-100 text-gray-700',
};

const TYPE_LABELS: Record<string, string> = {
  WateringReminder: 'Nhắc tưới nước',
  FertilizingReminder: 'Nhắc bón phân',
  ConsultationResponse: 'Phản hồi tư vấn',
  AIAnalysisComplete: 'Phân tích AI',
  ExpertAdvice: 'Lời khuyên chuyên gia',
  System: 'Hệ thống',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    try {
      const data = await getNotificationsUseCase();
      setNotifications(data);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleMarkAsRead = async (id: number) => {
    try {
      await markAsReadUseCase(id);
      await load();
    } catch {
      toast.error('Không thể đánh dấu đã đọc');
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllAsReadUseCase();
      await load();
      toast.success('Đã đánh dấu tất cả là đã đọc');
    } catch {
      toast.error('Không thể đánh dấu tất cả');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Thông báo</h1>
          <p className="text-gray-500">
            {unreadCount > 0 ? `${unreadCount} thông báo chưa đọc` : 'Đã đọc tất cả'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAll}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <CheckCheck className="w-5 h-5" />
            Đánh dấu tất cả đã đọc
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center">
          <Bell className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Chưa có thông báo nào</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm divide-y">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex items-start gap-4 ${n.isRead ? '' : 'bg-green-50'}`}
            >
              <span className={`px-2 py-1 text-xs rounded-full ${TYPE_COLORS[n.notificationType || ''] || 'bg-gray-100 text-gray-700'}`}>
                {TYPE_LABELS[n.notificationType || ''] || n.notificationType || 'N/A'}
              </span>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800">{n.title}</h4>
                <p className="text-sm text-gray-600 mt-1">{n.message}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(n.createdAt).toLocaleString('vi-VN')}
                </p>
              </div>
              {!n.isRead && (
                <button
                  onClick={() => handleMarkAsRead(n.id)}
                  className="flex items-center gap-1 text-sm text-green-600 hover:text-green-700"
                >
                  <Check className="w-4 h-4" />
                  Đã đọc
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

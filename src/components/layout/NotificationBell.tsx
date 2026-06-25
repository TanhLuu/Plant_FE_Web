'use client';

import { useEffect, useState, useRef } from 'react';
import { Bell, Check, CheckCheck, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  getNotificationsUseCase,
  getUnreadCountUseCase,
  markAsReadUseCase,
  markAllAsReadUseCase,
} from '@/features/notification/domain/usecases/notification.usecases';
import { Notification } from '@/features/notification/data/models/notification.model';

const NOTIFICATION_TYPE_LABELS: Record<string, string> = {
  WateringReminder: 'Nhắc tưới nước',
  FertilizingReminder: 'Nhắc bón phân',
  ConsultationResponse: 'Phản hồi tư vấn',
  AIAnalysisComplete: 'Phân tích AI',
  ExpertAdvice: 'Lời khuyên chuyên gia',
  System: 'Hệ thống',
};

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const loadUnreadCount = async () => {
    try {
      const count = await getUnreadCountUseCase();
      setUnreadCount(count);
    } catch {
      // silently fail
    }
  };

  const loadNotifications = async () => {
    setIsLoading(true);
    try {
      const data = await getNotificationsUseCase();
      setNotifications(data);
    } catch {
      toast.error('Không thể tải thông báo');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUnreadCount();
    const interval = setInterval(loadUnreadCount, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id: number) => {
    try {
      await markAsReadUseCase(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      toast.error('Không thể đánh dấu đã đọc');
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllAsReadUseCase();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('Đã đánh dấu tất cả là đã đọc');
    } catch {
      toast.error('Không thể đánh dấu tất cả');
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-lg border z-50">
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="font-semibold text-gray-800">Thông báo</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAll}
                  className="text-sm text-green-600 hover:text-green-700 flex items-center gap-1"
                >
                  <CheckCheck className="w-4 h-4" />
                  Đọc tất cả
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="p-6 text-center text-gray-500">Đang tải...</div>
            ) : notifications.length === 0 ? (
              <div className="p-6 text-center text-gray-500">Không có thông báo</div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 border-b last:border-b-0 hover:bg-gray-50 ${!n.isRead ? 'bg-green-50' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-gray-800">{n.title}</h4>
                        {n.notificationType && (
                          <span className="text-xs text-gray-400">
                            {NOTIFICATION_TYPE_LABELS[n.notificationType] || n.notificationType}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{n.message}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(n.createdAt).toLocaleString('vi-VN')}
                      </p>
                    </div>
                    {!n.isRead && (
                      <button
                        onClick={() => handleMarkAsRead(n.id)}
                        className="flex-shrink-0 p-1 text-green-600 hover:text-green-700 rounded"
                        title="Đánh dấu đã đọc"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

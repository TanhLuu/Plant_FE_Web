'use client';

import { useEffect } from 'react';
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useNotifications } from '@/core/store/notification.store';

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAll,
    refresh,
  } = useNotifications();

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleMarkAsRead = async (id: number) => {
    try {
      await markAsRead(id);
      toast.success('Đã đánh dấu đã đọc');
    } catch {
      toast.error('Không thể đánh dấu đã đọc');
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllAsRead();
      toast.success('Đã đánh dấu tất cả là đã đọc');
    } catch {
      toast.error('Không thể đánh dấu tất cả');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteNotification(id);
      toast.success('Đã xóa thông báo');
    } catch {
      toast.error('Không thể xóa thông báo');
    }
  };

  const handleDeleteAll = async () => {
    if (!confirm('Bạn có chắc muốn xóa tất cả thông báo?')) return;
    try {
      await deleteAll();
      toast.success('Đã xóa tất cả thông báo');
    } catch {
      toast.error('Không thể xóa tất cả thông báo');
    }
  };

  const handleNotificationClick = (notification: typeof notifications[0]) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    if (notification.link) {
      window.location.href = notification.link;
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays < 7) return `${diffDays} ngày trước`;
    return date.toLocaleDateString('vi-VN');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Thông báo</h1>
          <p className="text-gray-500">
            {unreadCount > 0 ? `${unreadCount} thông báo chưa đọc` : 'Đã đọc tất cả'}
          </p>
        </div>
        <div className="flex gap-2">
          {notifications.length > 0 && (
            <button
              onClick={handleDeleteAll}
              className="flex items-center gap-2 px-4 py-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50"
            >
              <Trash2 className="w-5 h-5" />
              Xóa tất cả
            </button>
          )}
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
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center">
          <Bell className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Chưa có thông báo nào</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm divide-y">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 flex items-start gap-4 cursor-pointer hover:bg-gray-50 ${
                !notification.isRead ? 'bg-blue-50' : ''
              }`}
              onClick={() => handleNotificationClick(notification)}
            >
              <div className="flex-shrink-0">
                {!notification.isRead && (
                  <span className="block w-3 h-3 bg-green-500 rounded-full"></span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className={`font-semibold text-gray-800 ${!notification.isRead ? 'font-bold' : ''}`}>
                  {notification.title}
                </h4>
                <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {formatTime(notification.createdAt)}
                  {notification.notificationType && (
                    <span className="ml-2 px-2 py-0.5 bg-gray-100 rounded text-gray-600">
                      {notification.notificationType}
                    </span>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                {!notification.isRead && (
                  <button
                    onClick={() => handleMarkAsRead(notification.id)}
                    className="flex items-center gap-1 text-sm text-green-600 hover:text-green-700 p-2 hover:bg-green-50 rounded"
                    title="Đánh dấu đã đọc"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(notification.id)}
                  className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded"
                  title="Xóa"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { apiClient } from '@/core/network';
import { API_ENDPOINTS } from '@/core/constants';
import { Notification, AdminStats } from '../models/notification.model';

export const notificationRemoteDataSource = {
  async getNotifications(): Promise<Notification[]> {
    return apiClient.get<Notification[]>(API_ENDPOINTS.notifications.list);
  },

  async getUnreadNotifications(): Promise<Notification[]> {
    return apiClient.get<Notification[]>(API_ENDPOINTS.notifications.unread);
  },

  async getUnreadCount(): Promise<number> {
    return apiClient.get<number>(API_ENDPOINTS.notifications.unreadCount);
  },

  async markAsRead(id: number): Promise<void> {
    return apiClient.put(API_ENDPOINTS.notifications.read(id));
  },

  async markAllAsRead(): Promise<void> {
    return apiClient.put(API_ENDPOINTS.notifications.readAll);
  },

  async deleteNotification(id: number): Promise<void> {
    return apiClient.delete(API_ENDPOINTS.notifications.delete(id));
  },

  async deleteAllNotifications(): Promise<void> {
    return apiClient.delete(API_ENDPOINTS.notifications.deleteAll);
  },

  async getAdminStats(): Promise<AdminStats> {
    return apiClient.get<AdminStats>(API_ENDPOINTS.admin.stats);
  },
};

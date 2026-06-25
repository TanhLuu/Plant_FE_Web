import { Notification, AdminStats } from '../../data/models/notification.model';

export interface NotificationRepository {
  getNotifications(): Promise<Notification[]>;
  getUnreadNotifications(): Promise<Notification[]>;
  getUnreadCount(): Promise<number>;
  markAsRead(id: number): Promise<void>;
  markAllAsRead(): Promise<void>;
  deleteNotification(id: number): Promise<void>;
  deleteAllNotifications(): Promise<void>;
  getAdminStats(): Promise<AdminStats>;
}

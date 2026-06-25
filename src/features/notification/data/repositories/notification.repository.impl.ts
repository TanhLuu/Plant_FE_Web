import { notificationRemoteDataSource } from '../datasources/notification.remote-datasource';
import { NotificationRepository } from '../../domain/repositories/notification.repository.interface';
import { Notification, AdminStats } from '../models/notification.model';

export class NotificationRepositoryImpl implements NotificationRepository {
  async getNotifications(): Promise<Notification[]> {
    return notificationRemoteDataSource.getNotifications();
  }

  async getUnreadNotifications(): Promise<Notification[]> {
    return notificationRemoteDataSource.getUnreadNotifications();
  }

  async getUnreadCount(): Promise<number> {
    return notificationRemoteDataSource.getUnreadCount();
  }

  async markAsRead(id: number): Promise<void> {
    return notificationRemoteDataSource.markAsRead(id);
  }

  async markAllAsRead(): Promise<void> {
    return notificationRemoteDataSource.markAllAsRead();
  }

  async deleteNotification(id: number): Promise<void> {
    return notificationRemoteDataSource.deleteNotification(id);
  }

  async deleteAllNotifications(): Promise<void> {
    return notificationRemoteDataSource.deleteAllNotifications();
  }

  async getAdminStats(): Promise<AdminStats> {
    return notificationRemoteDataSource.getAdminStats();
  }
}

export const notificationRepository = new NotificationRepositoryImpl();

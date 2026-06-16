import { notificationRepository } from '../../data/repositories/notification.repository.impl';

export const getNotificationsUseCase = async () => {
  return notificationRepository.getNotifications();
};

export const getUnreadNotificationsUseCase = async () => {
  return notificationRepository.getUnreadNotifications();
};

export const getUnreadCountUseCase = async () => {
  return notificationRepository.getUnreadCount();
};

export const markAsReadUseCase = async (id: number) => {
  return notificationRepository.markAsRead(id);
};

export const markAllAsReadUseCase = async () => {
  return notificationRepository.markAllAsRead();
};

export const getAdminStatsUseCase = async () => {
  return notificationRepository.getAdminStats();
};

export interface Notification {
  id: number;
  userId: number;
  senderId?: number;
  title: string;
  message: string;
  notificationType?: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
  readAt?: string;
  relatedEntityType?: string;
  relatedEntityId?: number;
}

export interface AdminStats {
  totalUsers: number;
  totalPlants: number;
  totalConsultations: number;
  pendingConsultations: number;
  resolvedConsultations: number;
  activeExperts: number;
}

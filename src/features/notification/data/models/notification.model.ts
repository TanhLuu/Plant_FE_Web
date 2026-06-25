export type NotificationType =
  | 'WateringReminder'
  | 'FertilizingReminder'
  | 'ConsultationResponse'
  | 'AIAnalysisComplete'
  | 'ExpertAdvice'
  | 'System';

export interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  notificationType: NotificationType | null;
  isRead: boolean;
  createdAt: string;
}

export interface AdminStats {
  totalUsers: number;
  totalConsultations: number;
  totalPlants: number;
  pendingConsultations: number;
  resolvedConsultations: number;
  activeExperts: number;
  totalExperts: number;
}

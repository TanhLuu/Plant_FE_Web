export interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface AdminStats {
  totalUsers: number;
  totalPlants: number;
  totalConsultations: number;
  pendingConsultations: number;
  resolvedConsultations: number;
  activeExperts: number;
}

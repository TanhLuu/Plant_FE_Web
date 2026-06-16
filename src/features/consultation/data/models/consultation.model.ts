export interface Consultation {
  id: number;
  userId: number;
  plantId?: number;
  expertId?: number;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface ExpertRequest {
  id: number;
  consultationId: number;
  expertId: number;
  status: 'pending' | 'accepted' | 'completed';
  respondedAt?: string;
}

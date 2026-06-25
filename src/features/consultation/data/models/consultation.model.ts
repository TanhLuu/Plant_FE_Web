export type ConsultationStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Completed' | 'Cancelled';
export type SeverityLevel = 'Mild' | 'Moderate' | 'Severe';

export interface Consultation {
  id: number;
  userId: number;
  userName: string;
  expertId: number | null;
  expertName: string | null;
  plantId: number;
  plantName: string;
  subject: string;
  description: string;
  expertNotes: string | null;
  recommendations: string | null;
  status: ConsultationStatus;
  severity: SeverityLevel;
  resolvedAt: string | null;
  createdAt: string;
}

export interface ExpertRequest {
  id: number;
  consultationId: number;
  expertId: number;
  status: 'pending' | 'accepted' | 'completed';
  respondedAt?: string;
}

export interface CompleteConsultationRequest {
  status: 'Completed' | 'Rejected' | 'Cancelled';
  expertNotes?: string | null;
  recommendations?: string | null;
}

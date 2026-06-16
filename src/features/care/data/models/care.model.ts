export interface CareLog {
  id: number;
  plantId: number;
  action: CareActionType;
  notes?: string;
  imageUrl?: string;
  performedAt: string;
  createdAt: string;
}

export type CareActionType = 'water' | 'fertilize' | 'prune' | 'repot' | 'pest_control' | 'other';

export interface Symptom {
  id: number;
  plantId: number;
  description: string;
  severity: 'mild' | 'moderate' | 'severe';
  imageUrl?: string;
  identifiedAt: string;
  resolvedAt?: string;
  resolved: boolean;
}

import { apiClient } from '@/core/network/api-client';
import { AdminStats } from '@/features/dashboard/data/models/dashboard.model';

export async function getAdminStatsUseCase(): Promise<AdminStats> {
  return await apiClient.get<AdminStats>('/api/admin/stats');
}

export async function getAdminPendingCountUseCase(): Promise<number> {
  return await apiClient.get<number>('/api/admin/consultations/pending/count');
}

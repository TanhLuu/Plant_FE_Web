import { apiClient } from '@/core/network';
import { ExpertProfile, ExpertRating, UpdateExpertProfileRequest } from '../models/expert.model';

export const expertRemoteDataSource = {
  async getAllExperts(): Promise<ExpertProfile[]> {
    return apiClient.get<ExpertProfile[]>('/api/experts');
  },

  async getExpertProfile(userId: number): Promise<ExpertProfile> {
    return apiClient.get<ExpertProfile>(`/api/experts/${userId}/profile`);
  },

  async getExpertRatings(userId: number): Promise<ExpertRating[]> {
    return apiClient.get<ExpertRating[]>(`/api/experts/${userId}/ratings`);
  },

  async getAllRatings(): Promise<ExpertRating[]> {
    return apiClient.get<ExpertRating[]>('/api/experts/all-ratings');
  },

  async updateProfile(dto: UpdateExpertProfileRequest): Promise<ExpertProfile> {
    return apiClient.put<ExpertProfile>('/api/experts/profile', dto);
  },

  async rateExpert(consultationId: number, ratingScore: number, comment: string | null): Promise<void> {
    return apiClient.post<void>(`/api/consultations/${consultationId}/rate`, {
      ratingScore,
      comment,
    });
  },
};

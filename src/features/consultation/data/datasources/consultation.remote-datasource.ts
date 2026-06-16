import { apiClient } from '@/core/network';
import { API_ENDPOINTS } from '@/core/constants';
import { Consultation, ExpertRequest } from '../models/consultation.model';

export const consultationRemoteDataSource = {
  async getConsultations(): Promise<Consultation[]> {
    return apiClient.get<Consultation[]>(API_ENDPOINTS.consultations.list);
  },

  async getConsultationById(id: number): Promise<Consultation> {
    return apiClient.get<Consultation>(API_ENDPOINTS.consultations.byId(id));
  },

  async getExpertRequests(): Promise<ExpertRequest[]> {
    return apiClient.get<ExpertRequest[]>(API_ENDPOINTS.expert.requests);
  },

  async acceptExpertRequest(id: number): Promise<ExpertRequest> {
    return apiClient.put<ExpertRequest>(API_ENDPOINTS.expert.accept(id));
  },

  async completeExpertRequest(id: number): Promise<ExpertRequest> {
    return apiClient.put<ExpertRequest>(API_ENDPOINTS.expert.complete(id));
  },
};

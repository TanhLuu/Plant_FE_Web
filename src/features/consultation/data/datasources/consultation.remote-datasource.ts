import { apiClient } from '@/core/network';
import { API_ENDPOINTS } from '@/core/constants';
import { Consultation, CreateConsultationRequest, CompleteConsultationRequest } from '../models/consultation.model';

export const consultationRemoteDataSource = {
  async createConsultation(dto: CreateConsultationRequest): Promise<Consultation> {
    return apiClient.post<Consultation>(API_ENDPOINTS.consultations.list, dto);
  },

  async getMyConsultations(): Promise<Consultation[]> {
    return apiClient.get<Consultation[]>(API_ENDPOINTS.consultations.list);
  },

  async getConsultationById(id: number): Promise<Consultation> {
    return apiClient.get<Consultation>(API_ENDPOINTS.consultations.byId(id));
  },

  // Admin: lấy tất cả đơn tư vấn
  async getAllRequests(): Promise<Consultation[]> {
    return apiClient.get<Consultation[]>('/api/expert/requests');
  },

  // Expert: lấy đơn của mình và đơn Pending
  async getMyExpertRequests(): Promise<Consultation[]> {
    return apiClient.get<Consultation[]>('/api/expert/my-requests');
  },

  async acceptConsultation(id: number): Promise<void> {
    return apiClient.put<void>(API_ENDPOINTS.expert.accept(id));
  },

  async completeConsultation(id: number, dto: CompleteConsultationRequest): Promise<void> {
    return apiClient.put<void>(API_ENDPOINTS.expert.complete(id), dto);
  },

  async getAdminConsultations(): Promise<Consultation[]> {
    return apiClient.get<Consultation[]>('/api/expert/requests');
  },
};

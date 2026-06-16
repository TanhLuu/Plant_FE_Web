import { apiClient } from '@/core/network';
import { API_ENDPOINTS } from '@/core/constants';
import {
  Symptom,
  CreateSymptomRequest,
  UpdateSymptomRequest,
} from '../models/symptom.model';

export const symptomRemoteDataSource = {
  async getAllSymptoms(): Promise<Symptom[]> {
    return apiClient.get<Symptom[]>(API_ENDPOINTS.symptoms.list);
  },

  async createSymptom(payload: CreateSymptomRequest): Promise<Symptom> {
    return apiClient.post<Symptom>(API_ENDPOINTS.symptoms.list, payload);
  },

  async updateSymptom(id: number, payload: UpdateSymptomRequest): Promise<Symptom> {
    return apiClient.put<Symptom>(API_ENDPOINTS.symptoms.byId(id), payload);
  },

  async deleteSymptom(id: number): Promise<void> {
    await apiClient.deleteVoid(API_ENDPOINTS.symptoms.byId(id));
  },
};

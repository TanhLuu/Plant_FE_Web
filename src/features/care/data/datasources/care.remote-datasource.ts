import { apiClient } from '@/core/network';
import { API_ENDPOINTS } from '@/core/constants';
import { CareLog, Symptom } from '../models/care.model';

export const careRemoteDataSource = {
  async getCareLogs(plantId: number): Promise<CareLog[]> {
    return apiClient.get<CareLog[]>(API_ENDPOINTS.care.logs(plantId));
  },

  async getSymptoms(plantId: number): Promise<Symptom[]> {
    return apiClient.get<Symptom[]>(API_ENDPOINTS.care.symptoms(plantId));
  },

  async getSymptomsList(): Promise<Symptom[]> {
    return apiClient.get<Symptom[]>(API_ENDPOINTS.care.symptomsList);
  },
};

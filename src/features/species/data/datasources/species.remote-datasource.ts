import { apiClient } from '@/core/network';
import { API_ENDPOINTS } from '@/core/constants';
import {
  PlantSpecies,
  CreatePlantSpeciesRequest,
  UpdatePlantSpeciesRequest,
} from '../models/species.model';

export const speciesRemoteDataSource = {
  async getAllSpecies(): Promise<PlantSpecies[]> {
    return apiClient.get<PlantSpecies[]>(API_ENDPOINTS.species.list);
  },

  async getSpeciesById(id: number): Promise<PlantSpecies> {
    return apiClient.get<PlantSpecies>(API_ENDPOINTS.species.byId(id));
  },

  async createSpecies(payload: CreatePlantSpeciesRequest): Promise<PlantSpecies> {
    return apiClient.post<PlantSpecies>(API_ENDPOINTS.species.list, payload);
  },

  async updateSpecies(id: number, payload: UpdatePlantSpeciesRequest): Promise<PlantSpecies> {
    return apiClient.put<PlantSpecies>(API_ENDPOINTS.species.byId(id), payload);
  },

  async deleteSpecies(id: number): Promise<void> {
    await apiClient.delete<unknown>(API_ENDPOINTS.species.byId(id));
  },
};

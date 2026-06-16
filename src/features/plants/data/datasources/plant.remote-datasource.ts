import { apiClient } from '@/core/network';
import { API_ENDPOINTS } from '@/core/constants';
import { Plant, Species } from '../models/plant.model';

export const plantRemoteDataSource = {
  async getPlants(): Promise<Plant[]> {
    return apiClient.get<Plant[]>(API_ENDPOINTS.plants.list);
  },

  async getPlantById(id: number): Promise<Plant> {
    return apiClient.get<Plant>(API_ENDPOINTS.plants.byId(id));
  },

  async getSpecies(): Promise<Species[]> {
    return apiClient.get<Species[]>(API_ENDPOINTS.species.list);
  },

  async getSpeciesById(id: number): Promise<Species> {
    return apiClient.get<Species>(API_ENDPOINTS.species.byId(id));
  },
};

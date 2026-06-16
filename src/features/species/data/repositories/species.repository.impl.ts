import { speciesRemoteDataSource } from '../datasources/species.remote-datasource';
import { SpeciesRepository } from '../../domain/repositories/species.repository.interface';
import {
  PlantSpecies,
  CreatePlantSpeciesRequest,
  UpdatePlantSpeciesRequest,
} from '../models/species.model';

export class SpeciesRepositoryImpl implements SpeciesRepository {
  async getAllSpecies(): Promise<PlantSpecies[]> {
    return speciesRemoteDataSource.getAllSpecies();
  }

  async getSpeciesById(id: number): Promise<PlantSpecies> {
    return speciesRemoteDataSource.getSpeciesById(id);
  }

  async createSpecies(payload: CreatePlantSpeciesRequest): Promise<PlantSpecies> {
    return speciesRemoteDataSource.createSpecies(payload);
  }

  async updateSpecies(id: number, payload: UpdatePlantSpeciesRequest): Promise<PlantSpecies> {
    return speciesRemoteDataSource.updateSpecies(id, payload);
  }

  async deleteSpecies(id: number): Promise<void> {
    return speciesRemoteDataSource.deleteSpecies(id);
  }
}

export const speciesRepository = new SpeciesRepositoryImpl();

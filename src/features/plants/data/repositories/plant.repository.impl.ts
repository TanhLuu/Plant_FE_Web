import { plantRemoteDataSource } from '../datasources/plant.remote-datasource';
import { PlantRepository } from '../../domain/repositories/plant.repository.interface';
import { Plant, Species } from '../models/plant.model';

export class PlantRepositoryImpl implements PlantRepository {
  async getPlants(): Promise<Plant[]> {
    return plantRemoteDataSource.getPlants();
  }

  async getPlantById(id: number): Promise<Plant> {
    return plantRemoteDataSource.getPlantById(id);
  }

  async getSpecies(): Promise<Species[]> {
    return plantRemoteDataSource.getSpecies();
  }

  async getSpeciesById(id: number): Promise<Species> {
    return plantRemoteDataSource.getSpeciesById(id);
  }
}

export const plantRepository = new PlantRepositoryImpl();

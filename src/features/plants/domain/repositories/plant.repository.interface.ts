import { Plant, Species } from '../../data/models/plant.model';

export interface PlantRepository {
  getPlants(): Promise<Plant[]>;
  getPlantById(id: number): Promise<Plant>;
  getSpecies(): Promise<Species[]>;
  getSpeciesById(id: number): Promise<Species>;
}

import {
  PlantSpecies,
  CreatePlantSpeciesRequest,
  UpdatePlantSpeciesRequest,
} from '../../data/models/species.model';

export interface SpeciesRepository {
  getAllSpecies(): Promise<PlantSpecies[]>;
  getSpeciesById(id: number): Promise<PlantSpecies>;
  createSpecies(payload: CreatePlantSpeciesRequest): Promise<PlantSpecies>;
  updateSpecies(id: number, payload: UpdatePlantSpeciesRequest): Promise<PlantSpecies>;
  deleteSpecies(id: number): Promise<void>;
}

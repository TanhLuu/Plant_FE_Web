import { plantRepository } from '../../data/repositories/plant.repository.impl';

export const getPlantsUseCase = async () => {
  return plantRepository.getPlants();
};

export const getPlantByIdUseCase = async (id: number) => {
  return plantRepository.getPlantById(id);
};

export const getSpeciesUseCase = async () => {
  return plantRepository.getSpecies();
};

export const getSpeciesByIdUseCase = async (id: number) => {
  return plantRepository.getSpeciesById(id);
};

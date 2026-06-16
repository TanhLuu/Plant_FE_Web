import { speciesRepository } from '../../data/repositories/species.repository.impl';

export const getAllSpeciesUseCase = async () => {
  return speciesRepository.getAllSpecies();
};

export const getSpeciesByIdUseCase = async (id: number) => {
  return speciesRepository.getSpeciesById(id);
};

export const createSpeciesUseCase = async (
  payload: import('../../data/models/species.model').CreatePlantSpeciesRequest
) => {
  return speciesRepository.createSpecies(payload);
};

export const updateSpeciesUseCase = async (
  id: number,
  payload: import('../../data/models/species.model').UpdatePlantSpeciesRequest
) => {
  return speciesRepository.updateSpecies(id, payload);
};

export const deleteSpeciesUseCase = async (id: number) => {
  return speciesRepository.deleteSpecies(id);
};

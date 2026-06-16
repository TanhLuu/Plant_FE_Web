import { symptomRepository } from '../../data/repositories/symptom.repository.impl';

export const getAllSymptomsUseCase = async () => {
  return symptomRepository.getAllSymptoms();
};

export const createSymptomUseCase = async (
  payload: import('../../data/models/symptom.model').CreateSymptomRequest
) => {
  return symptomRepository.createSymptom(payload);
};

export const updateSymptomUseCase = async (
  id: number,
  payload: import('../../data/models/symptom.model').UpdateSymptomRequest
) => {
  return symptomRepository.updateSymptom(id, payload);
};

export const deleteSymptomUseCase = async (id: number) => {
  return symptomRepository.deleteSymptom(id);
};

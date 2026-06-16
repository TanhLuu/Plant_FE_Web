import { careRepository } from '../../data/repositories/care.repository.impl';

export const getCareLogsUseCase = async (plantId: number) => {
  return careRepository.getCareLogs(plantId);
};

export const getSymptomsUseCase = async (plantId: number) => {
  return careRepository.getSymptoms(plantId);
};

export const getSymptomsListUseCase = async () => {
  return careRepository.getSymptomsList();
};

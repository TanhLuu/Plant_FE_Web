import { consultationRepository } from '../../data/repositories/consultation.repository.impl';

export const getConsultationsUseCase = async () => {
  return consultationRepository.getConsultations();
};

export const getConsultationByIdUseCase = async (id: number) => {
  return consultationRepository.getConsultationById(id);
};

export const getExpertRequestsUseCase = async () => {
  return consultationRepository.getExpertRequests();
};

export const acceptExpertRequestUseCase = async (id: number) => {
  return consultationRepository.acceptExpertRequest(id);
};

export const completeExpertRequestUseCase = async (id: number) => {
  return consultationRepository.completeExpertRequest(id);
};

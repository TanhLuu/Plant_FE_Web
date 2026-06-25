import { consultationRepository } from '../../data/repositories/consultation.repository.impl';
import { CompleteConsultationRequest } from '../../data/models/consultation.model';

export const getMyConsultationsUseCase = async () => {
  return consultationRepository.getMyConsultations();
};

export const getConsultationByIdUseCase = async (id: number) => {
  return consultationRepository.getConsultationById(id);
};

export const getAllRequestsUseCase = async () => {
  return consultationRepository.getAllRequests();
};

export const acceptConsultationUseCase = async (id: number) => {
  return consultationRepository.acceptConsultation(id);
};

export const completeConsultationUseCase = async (id: number, dto: CompleteConsultationRequest) => {
  return consultationRepository.completeConsultation(id, dto);
};

export const getAdminConsultationsUseCase = async () => {
  return consultationRepository.getAdminConsultations();
};

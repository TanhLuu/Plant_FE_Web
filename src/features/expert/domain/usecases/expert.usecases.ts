import { expertRepository } from '../../data/repositories/expert.repository.impl';
import { UpdateExpertProfileRequest } from '../../data/models/expert.model';

export const getAllExpertsUseCase = async () => {
  return expertRepository.getAllExperts();
};

export const getExpertProfileUseCase = async (userId: number) => {
  return expertRepository.getExpertProfile(userId);
};

export const getExpertRatingsUseCase = async (userId: number) => {
  return expertRepository.getExpertRatings(userId);
};

export const getAllRatingsUseCase = async () => {
  return expertRepository.getAllRatings();
};

export const updateExpertProfileUseCase = async (dto: UpdateExpertProfileRequest) => {
  return expertRepository.updateProfile(dto);
};

export const rateExpertUseCase = async (consultationId: number, ratingScore: number, comment: string | null) => {
  return expertRepository.rateExpert(consultationId, ratingScore, comment);
};

import { ExpertProfile, ExpertRating, UpdateExpertProfileRequest } from '../../data/models/expert.model';

export interface IExpertRepository {
  getAllExperts(): Promise<ExpertProfile[]>;
  getExpertProfile(userId: number): Promise<ExpertProfile>;
  getExpertRatings(userId: number): Promise<ExpertRating[]>;
  getAllRatings(): Promise<ExpertRating[]>;
  updateProfile(dto: UpdateExpertProfileRequest): Promise<ExpertProfile>;
  rateExpert(consultationId: number, ratingScore: number, comment: string | null): Promise<void>;
}

import { IExpertRepository } from '../../domain/repositories/expert.repository.interface';
import { expertRemoteDataSource } from '../datasources/expert.remote-datasource';
import { ExpertProfile, ExpertRating, UpdateExpertProfileRequest } from '../models/expert.model';

class ExpertRepository implements IExpertRepository {
  async getAllExperts(): Promise<ExpertProfile[]> {
    return expertRemoteDataSource.getAllExperts();
  }

  async getExpertProfile(userId: number): Promise<ExpertProfile> {
    return expertRemoteDataSource.getExpertProfile(userId);
  }

  async getExpertRatings(userId: number): Promise<ExpertRating[]> {
    return expertRemoteDataSource.getExpertRatings(userId);
  }

  async getAllRatings(): Promise<ExpertRating[]> {
    return expertRemoteDataSource.getAllRatings();
  }

  async updateProfile(dto: UpdateExpertProfileRequest): Promise<ExpertProfile> {
    return expertRemoteDataSource.updateProfile(dto);
  }

  async rateExpert(consultationId: number, ratingScore: number, comment: string | null): Promise<void> {
    return expertRemoteDataSource.rateExpert(consultationId, ratingScore, comment);
  }
}

export const expertRepository = new ExpertRepository();

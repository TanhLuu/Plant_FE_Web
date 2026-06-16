import { consultationRemoteDataSource } from '../datasources/consultation.remote-datasource';
import { ConsultationRepository } from '../../domain/repositories/consultation.repository.interface';
import { Consultation, ExpertRequest } from '../models/consultation.model';

export class ConsultationRepositoryImpl implements ConsultationRepository {
  async getConsultations(): Promise<Consultation[]> {
    return consultationRemoteDataSource.getConsultations();
  }

  async getConsultationById(id: number): Promise<Consultation> {
    return consultationRemoteDataSource.getConsultationById(id);
  }

  async getExpertRequests(): Promise<ExpertRequest[]> {
    return consultationRemoteDataSource.getExpertRequests();
  }

  async acceptExpertRequest(id: number): Promise<ExpertRequest> {
    return consultationRemoteDataSource.acceptExpertRequest(id);
  }

  async completeExpertRequest(id: number): Promise<ExpertRequest> {
    return consultationRemoteDataSource.completeExpertRequest(id);
  }
}

export const consultationRepository = new ConsultationRepositoryImpl();

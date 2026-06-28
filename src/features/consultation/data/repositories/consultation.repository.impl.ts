import { consultationRemoteDataSource } from '../datasources/consultation.remote-datasource';
import { ConsultationRepository } from '../../domain/repositories/consultation.repository.interface';
import { Consultation, CreateConsultationRequest, CompleteConsultationRequest } from '../models/consultation.model';

export class ConsultationRepositoryImpl implements ConsultationRepository {
  async createConsultation(dto: CreateConsultationRequest): Promise<Consultation> {
    return consultationRemoteDataSource.createConsultation(dto);
  }

  async getMyConsultations(): Promise<Consultation[]> {
    return consultationRemoteDataSource.getMyConsultations();
  }

  async getConsultationById(id: number): Promise<Consultation> {
    return consultationRemoteDataSource.getConsultationById(id);
  }

  async getAllRequests(): Promise<Consultation[]> {
    return consultationRemoteDataSource.getAllRequests();
  }

  async getMyExpertRequests(): Promise<Consultation[]> {
    return consultationRemoteDataSource.getMyExpertRequests();
  }

  async acceptConsultation(id: number): Promise<void> {
    return consultationRemoteDataSource.acceptConsultation(id);
  }

  async completeConsultation(id: number, dto: CompleteConsultationRequest): Promise<void> {
    return consultationRemoteDataSource.completeConsultation(id, dto);
  }

  async getAdminConsultations(): Promise<Consultation[]> {
    return consultationRemoteDataSource.getAdminConsultations();
  }
}

export const consultationRepository = new ConsultationRepositoryImpl();

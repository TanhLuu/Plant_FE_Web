import { Consultation, CreateConsultationRequest, CompleteConsultationRequest } from '../../data/models/consultation.model';

export interface ConsultationRepository {
  createConsultation(dto: CreateConsultationRequest): Promise<Consultation>;
  getMyConsultations(): Promise<Consultation[]>;
  getConsultationById(id: number): Promise<Consultation>;
  getAllRequests(): Promise<Consultation[]>;
  getMyExpertRequests(): Promise<Consultation[]>;
  acceptConsultation(id: number): Promise<void>;
  completeConsultation(id: number, dto: CompleteConsultationRequest): Promise<void>;
  getAdminConsultations(): Promise<Consultation[]>;
}

import { Consultation, CompleteConsultationRequest } from '../../data/models/consultation.model';

export interface ConsultationRepository {
  getMyConsultations(): Promise<Consultation[]>;
  getConsultationById(id: number): Promise<Consultation>;
  getAllRequests(): Promise<Consultation[]>;
  acceptConsultation(id: number): Promise<void>;
  completeConsultation(id: number, dto: CompleteConsultationRequest): Promise<void>;
  getAdminConsultations(): Promise<Consultation[]>;
}

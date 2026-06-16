import { Consultation, ExpertRequest } from '../../data/models/consultation.model';

export interface ConsultationRepository {
  getConsultations(): Promise<Consultation[]>;
  getConsultationById(id: number): Promise<Consultation>;
  getExpertRequests(): Promise<ExpertRequest[]>;
  acceptExpertRequest(id: number): Promise<ExpertRequest>;
  completeExpertRequest(id: number): Promise<ExpertRequest>;
}

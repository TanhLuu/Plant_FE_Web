import {
  Symptom,
  CreateSymptomRequest,
  UpdateSymptomRequest,
} from '../../data/models/symptom.model';

export interface SymptomRepository {
  getAllSymptoms(): Promise<Symptom[]>;
  createSymptom(payload: CreateSymptomRequest): Promise<Symptom>;
  updateSymptom(id: number, payload: UpdateSymptomRequest): Promise<Symptom>;
  deleteSymptom(id: number): Promise<void>;
}

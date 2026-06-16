import { CareLog, Symptom } from '../../data/models/care.model';

export interface CareRepository {
  getCareLogs(plantId: number): Promise<CareLog[]>;
  getSymptoms(plantId: number): Promise<Symptom[]>;
  getSymptomsList(): Promise<Symptom[]>;
}

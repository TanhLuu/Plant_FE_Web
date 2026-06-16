import { symptomRemoteDataSource } from '../datasources/symptom.remote-datasource';
import { SymptomRepository } from '../../domain/repositories/symptom.repository.interface';
import {
  Symptom,
  CreateSymptomRequest,
  UpdateSymptomRequest,
} from '../models/symptom.model';

export class SymptomRepositoryImpl implements SymptomRepository {
  async getAllSymptoms(): Promise<Symptom[]> {
    return symptomRemoteDataSource.getAllSymptoms();
  }

  async createSymptom(payload: CreateSymptomRequest): Promise<Symptom> {
    return symptomRemoteDataSource.createSymptom(payload);
  }

  async updateSymptom(id: number, payload: UpdateSymptomRequest): Promise<Symptom> {
    return symptomRemoteDataSource.updateSymptom(id, payload);
  }

  async deleteSymptom(id: number): Promise<void> {
    return symptomRemoteDataSource.deleteSymptom(id);
  }
}

export const symptomRepository = new SymptomRepositoryImpl();

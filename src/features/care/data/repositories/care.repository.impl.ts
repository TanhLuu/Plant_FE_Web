import { careRemoteDataSource } from '../datasources/care.remote-datasource';
import { CareRepository } from '../../domain/repositories/care.repository.interface';
import { CareLog, Symptom } from '../models/care.model';

export class CareRepositoryImpl implements CareRepository {
  async getCareLogs(plantId: number): Promise<CareLog[]> {
    return careRemoteDataSource.getCareLogs(plantId);
  }

  async getSymptoms(plantId: number): Promise<Symptom[]> {
    return careRemoteDataSource.getSymptoms(plantId);
  }

  async getSymptomsList(): Promise<Symptom[]> {
    return careRemoteDataSource.getSymptomsList();
  }
}

export const careRepository = new CareRepositoryImpl();

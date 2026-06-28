import { authRemoteDataSource } from '../datasources/auth.remote-datasource';
import { AuthRepository } from '../../domain/repositories/auth.repository.interface';
import { AuthResponse, LoginRequest, User } from '../models/auth.model';

export class AuthRepositoryImpl implements AuthRepository {
  async login(data: LoginRequest): Promise<AuthResponse> {
    return authRemoteDataSource.login(data);
  }

  async logout(): Promise<void> {
    return authRemoteDataSource.logout();
  }

  async getCurrentUser(): Promise<User> {
    return authRemoteDataSource.getCurrentUser();
  }

  async getAllUsers(): Promise<User[]> {
    return authRemoteDataSource.getAllUsers();
  }

  async deactivateUser(id: number): Promise<User> {
    return authRemoteDataSource.deactivateUser(id);
  }

  async activateUser(id: number): Promise<User> {
    return authRemoteDataSource.activateUser(id);
  }

  async updateProfile(data: { fullName: string; avatarUrl?: string | null }): Promise<User> {
    return authRemoteDataSource.updateProfile(data);
  }

  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<void> {
    return authRemoteDataSource.changePassword(data);
  }

  async createExpert(data: { fullName: string; email: string }): Promise<{ userId: number; email: string; message: string }> {
    return authRemoteDataSource.createExpert(data);
  }
}

export const authRepository = new AuthRepositoryImpl();

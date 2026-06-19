import { authRemoteDataSource } from '../datasources/auth.remote-datasource';
import { AuthRepository } from '../../domain/repositories/auth.repository.interface';
import { AuthResponse, LoginRequest, User } from '../models/auth.model';
import Cookies from 'js-cookie';

export class AuthRepositoryImpl implements AuthRepository {
  async login(data: LoginRequest): Promise<AuthResponse> {
    return authRemoteDataSource.login(data);
  }

  async logout(): Promise<void> {
    const refreshToken = Cookies.get('refreshToken') || '';
    return authRemoteDataSource.logout(refreshToken);
  }

  async getCurrentUser(): Promise<User> {
    return authRemoteDataSource.getCurrentUser();
  }
}

export const authRepository = new AuthRepositoryImpl();

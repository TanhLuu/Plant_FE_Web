import { apiClient } from '@/core/network';
import { API_ENDPOINTS } from '@/core/constants';
import { AuthResponse, LoginRequest, User, RefreshTokenRequest } from '../models/auth.model';

export const authRemoteDataSource = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>(API_ENDPOINTS.auth.login, data);
  },

  async refreshToken(data: RefreshTokenRequest): Promise<{ accessToken: string; refreshToken: string }> {
    return apiClient.post(API_ENDPOINTS.auth.refresh, data);
  },

  async logout(refreshToken: string): Promise<void> {
    return apiClient.postVoid(API_ENDPOINTS.auth.logout, { refreshToken });
  },

  async getCurrentUser(): Promise<User> {
    return apiClient.get<User>(API_ENDPOINTS.user.me);
  },
};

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

  async logout(): Promise<void> {
    return apiClient.post(API_ENDPOINTS.auth.logout);
  },

  async getCurrentUser(): Promise<User> {
    return apiClient.get<User>(API_ENDPOINTS.user.me);
  },

  async updateProfile(data: { fullName: string; avatarUrl?: string | null }): Promise<User> {
    return apiClient.put<User>(API_ENDPOINTS.user.profile, data);
  },

  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<void> {
    return apiClient.post<void>(API_ENDPOINTS.user.changePassword, data);
  },
};

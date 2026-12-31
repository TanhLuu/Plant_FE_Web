import { apiClient } from '@/core/network';
import { API_ENDPOINTS } from '@/core/constants';
import { AuthResponse, LoginRequest, User, RefreshTokenRequest } from '../models/auth.model';

export interface ForgotPasswordResponse {
  message: string;
}

export interface ResetPasswordRequest {
  email: string;
  code: string;
  newPassword: string;
}

export const authRemoteDataSource = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>(API_ENDPOINTS.auth.login, data);
  },

  async refreshToken(data: RefreshTokenRequest): Promise<{ accessToken: string; refreshToken: string }> {
    return apiClient.post(API_ENDPOINTS.auth.refresh, data);
  },

  async logout(refreshToken: string): Promise<void> {
    return apiClient.post(API_ENDPOINTS.auth.logout, { refreshToken });
  },

  async forgotPassword(email: string): Promise<ForgotPasswordResponse> {
    return apiClient.post<ForgotPasswordResponse>(API_ENDPOINTS.auth.forgotPassword, { email });
  },

  async resetPassword(data: ResetPasswordRequest): Promise<ForgotPasswordResponse> {
    return apiClient.post<ForgotPasswordResponse>(API_ENDPOINTS.auth.resetPassword, data);
  },

  async resendVerificationCode(email: string): Promise<ForgotPasswordResponse> {
    return apiClient.post<ForgotPasswordResponse>(API_ENDPOINTS.auth.resendCode, { email });
  },

  async getCurrentUser(): Promise<User> {
    return apiClient.get<User>(API_ENDPOINTS.user.me);
  },

  async getAllUsers(): Promise<User[]> {
    return apiClient.get<User[]>(API_ENDPOINTS.user.all);
  },

  async deactivateUser(id: number): Promise<User> {
    return apiClient.put<User>(API_ENDPOINTS.user.deactivate(id));
  },

  async activateUser(id: number): Promise<User> {
    return apiClient.put<User>(API_ENDPOINTS.user.activate(id));
  },

  async updateProfile(data: { fullName: string; avatarUrl?: string | null }): Promise<User> {
    return apiClient.put<User>(API_ENDPOINTS.user.profile, data);
  },

  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<void> {
    return apiClient.post<void>(API_ENDPOINTS.user.changePassword, data);
  },

  async createExpert(data: { fullName: string; email: string }): Promise<{ userId: number; email: string; message: string }> {
    return apiClient.post(API_ENDPOINTS.user.createExpert, data);
  },
};

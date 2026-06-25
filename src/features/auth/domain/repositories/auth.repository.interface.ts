import { AuthResponse, LoginRequest, User } from '../../data/models/auth.model';

export interface AuthRepository {
  login(data: LoginRequest): Promise<AuthResponse>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User>;
  updateProfile(data: { fullName: string; avatarUrl?: string | null }): Promise<User>;
  changePassword(data: { currentPassword: string; newPassword: string }): Promise<void>;
}

import { AuthResponse, LoginRequest, User } from '../../data/models/auth.model';

export interface AuthRepository {
  login(data: LoginRequest): Promise<AuthResponse>;
  logout(refreshToken: string): Promise<void>;
  getCurrentUser(): Promise<User>;
  getAllUsers(): Promise<User[]>;
  deactivateUser(id: number): Promise<User>;
  activateUser(id: number): Promise<User>;
  updateProfile(data: { fullName: string; avatarUrl?: string | null }): Promise<User>;
  changePassword(data: { currentPassword: string; newPassword: string }): Promise<void>;
  createExpert(data: { fullName: string; email: string }): Promise<{ userId: number; email: string; message: string }>;
  forgotPassword(email: string): Promise<{ message: string }>;
  resetPassword(data: { email: string; code: string; newPassword: string }): Promise<{ message: string }>;
  resendVerificationCode(email: string): Promise<{ message: string }>;
}

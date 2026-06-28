import { AuthResponse, LoginRequest, User } from '../../data/models/auth.model';

export interface AuthRepository {
  login(data: LoginRequest): Promise<AuthResponse>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User>;
  getAllUsers(): Promise<User[]>;
  deactivateUser(id: number): Promise<User>;
  activateUser(id: number): Promise<User>;
  updateProfile(data: { fullName: string; avatarUrl?: string | null }): Promise<User>;
  changePassword(data: { currentPassword: string; newPassword: string }): Promise<void>;
  createExpert(data: { fullName: string; email: string }): Promise<{ userId: number; email: string; message: string }>;
}

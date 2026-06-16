import { AuthResponse, LoginRequest, User } from '../../data/models/auth.model';

export interface AuthRepository {
  login(data: LoginRequest): Promise<AuthResponse>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User>;
}

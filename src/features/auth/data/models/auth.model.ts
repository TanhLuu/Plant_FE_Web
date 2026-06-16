export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: User;
}

export type UserRoleString = 'Admin' | 'Expert' | 'User' | 'admin' | 'expert' | 'user';

export interface User {
  id: number;
  fullName: string;
  email: string;
  avatarUrl?: string;
  isActive: boolean;
  role: string;
  createdAt: string;
}

export function normalizeRole(role: string): 'user' | 'expert' | 'admin' {
  const r = role.toLowerCase();
  if (r === 'admin') return 'admin';
  if (r === 'expert') return 'expert';
  return 'user';
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

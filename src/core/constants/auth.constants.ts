export const AUTH_COOKIES = {
  accessToken: 'accessToken',
  refreshToken: 'refreshToken',
} as const;

export const AUTH_ROUTES = {
  login: '/auth/login',
} as const;

export const PROTECTED_ROUTES = [
  '/dashboard',
  '/consultations',
  '/notifications',
  '/ai-insights',
  '/admin',
  '/profile',
] as const;

export type UserRole = 'user' | 'expert' | 'admin';

export const ADMIN_ROLES: UserRole[] = ['admin', 'expert'];

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  user: [],
  expert: ['read:all_plants', 'write:expert_response', 'read:expert_requests', 'read:consultations'],
  admin: ['read:all', 'write:all', 'manage:users', 'manage:consultations', 'read:admin_stats'],
};

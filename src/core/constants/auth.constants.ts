export const AUTH_COOKIES = {
  accessToken: 'accessToken',
  refreshToken: 'refreshToken',
} as const;

export const AUTH_ROUTES = {
  login: '/auth/login',
} as const;

export type UserRole = 'user' | 'expert' | 'admin';

import Cookies from 'js-cookie';
import { AUTH_COOKIES } from '@/core/constants';
import { authRepository } from '../../data/repositories/auth.repository.impl';
import { LoginRequest } from '../../data/models/auth.model';

export const loginUseCase = async (data: LoginRequest) => {
  const response = await authRepository.login(data);

  Cookies.set(AUTH_COOKIES.accessToken, response.accessToken);
  Cookies.set(AUTH_COOKIES.refreshToken, response.refreshToken);

  return response;
};

export const logoutUseCase = async () => {
  try {
    await authRepository.logout();
  } finally {
    Cookies.remove(AUTH_COOKIES.accessToken);
    Cookies.remove(AUTH_COOKIES.refreshToken);
  }
};

export const getCurrentUserUseCase = async () => {
  return authRepository.getCurrentUser();
};

export const getAllUsersUseCase = async () => {
  return authRepository.getAllUsers();
};

export const deactivateUserUseCase = async (id: number) => {
  return authRepository.deactivateUser(id);
};

export const activateUserUseCase = async (id: number) => {
  return authRepository.activateUser(id);
};

export const updateProfileUseCase = async (data: { fullName: string; avatarUrl?: string | null }) => {
  return authRepository.updateProfile(data);
};

export const changePasswordUseCase = async (data: { currentPassword: string; newPassword: string }) => {
  return authRepository.changePassword(data);
};

export const createExpertUseCase = async (data: { fullName: string; email: string }) => {
  return authRepository.createExpert(data);
};

export const forgotPasswordUseCase = async (email: string) => {
  return authRepository.forgotPassword(email);
};

export const resetPasswordUseCase = async (data: { email: string; code: string; newPassword: string }) => {
  return authRepository.resetPassword(data);
};

export const resendVerificationCodeUseCase = async (email: string) => {
  return authRepository.resendVerificationCode(email);
};

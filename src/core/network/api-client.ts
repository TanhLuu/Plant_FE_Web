import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';
import { API_BASE_URL, REQUEST_TIMEOUT } from '@/core/constants';
import { authInterceptor } from './auth.interceptor';
import {
  NetworkError,
  UnauthorizedError,
  ServerError,
  ValidationError,
  NotFoundError,
} from '@/core/errors/app-errors';

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
}

class ApiClient {
  private instance: AxiosInstance;

  constructor() {
    this.instance = axios.create({
      baseURL: API_BASE_URL,
      timeout: REQUEST_TIMEOUT.connect,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    authInterceptor(this.instance);

    this.instance.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshed = await this.refreshToken();
            if (refreshed && originalRequest.headers) {
              const newToken = Cookies.get('accessToken');
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return this.instance(originalRequest);
            }
          } catch {
            Cookies.remove('accessToken');
            Cookies.remove('refreshToken');
            if (typeof window !== 'undefined') {
              window.location.href = '/auth/login';
            }
          }
        }

        return Promise.reject(this.handleError(error));
      }
    );
  }

  private async refreshToken(): Promise<boolean> {
    const refreshToken = Cookies.get('refreshToken');
    if (!refreshToken) return false;

    try {
      const response = await axios.post<ApiEnvelope<{ accessToken: string; refreshToken: string }>>(
        `${API_BASE_URL}/api/auth/refresh`,
        { refreshToken }
      );

      const payload = response.data?.data;
      if (response.status === 200 && payload) {
        Cookies.set('accessToken', payload.accessToken);
        Cookies.set('refreshToken', payload.refreshToken);
        return true;
      }
    } catch {
      return false;
    }

    return false;
  }

  private handleError(error: AxiosError): Error {
    if (!error.response) {
      return new NetworkError('No internet connection');
    }

    const statusCode = error.response.status;
    const message =
      (error.response.data as { message?: string })?.message || 'Server error';

    switch (statusCode) {
      case 400:
        return new ValidationError(message);
      case 401:
        return new UnauthorizedError(message);
      case 404:
        return new NotFoundError(message);
      default:
        return new ServerError(message, statusCode);
    }
  }

  private unwrap<T>(response: { data: ApiEnvelope<T> }): T {
    if (response.data && response.data.success === false) {
      throw new Error(response.data.message || 'Request failed');
    }
    if (response.data?.data === undefined || response.data?.data === null) {
      throw new Error('Empty response from server');
    }
    return response.data.data as T;
  }

  private unwrapVoid(response: { data: ApiEnvelope<unknown> }): void {
    if (response.data && response.data.success === false) {
      throw new Error(response.data.message || 'Request failed');
    }
  }

  async get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
    const response = await this.instance.get<ApiEnvelope<T>>(url, { params });
    return this.unwrap<T>(response);
  }

  async post<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.instance.post<ApiEnvelope<T>>(url, data);
    return this.unwrap<T>(response);
  }

  async postVoid(url: string, data?: unknown): Promise<void> {
    const response = await this.instance.post<ApiEnvelope<unknown>>(url, data);
    this.unwrapVoid(response);
  }

  async put<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.instance.put<ApiEnvelope<T>>(url, data);
    return this.unwrap<T>(response);
  }

  async delete<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.instance.delete<ApiEnvelope<T>>(url, { data });
    return this.unwrap<T>(response);
  }

  async deleteVoid(url: string, data?: unknown): Promise<void> {
    const response = await this.instance.delete<ApiEnvelope<unknown>>(url, { data });
    this.unwrapVoid(response);
  }

  async patch<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.instance.patch<ApiEnvelope<T>>(url, data);
    return this.unwrap<T>(response);
  }
}

export const apiClient = new ApiClient();

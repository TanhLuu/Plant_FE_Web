import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { session } from '@/core/auth/session';
import { API_BASE_URL, API_ENDPOINTS, AUTH_ROUTES, REQUEST_TIMEOUT } from '@/core/constants';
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

export class ApiClient {
  private instance: AxiosInstance;
  private refreshing: Promise<string | null> | null = null;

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

        // A 401 from the auth endpoints means wrong credentials, not an expired session.
        const isAuthCall = originalRequest?.url?.startsWith('/api/auth/');
        if (error.response?.status === 401 && !isAuthCall && !originalRequest._retry) {
          originalRequest._retry = true;

          const accessToken = await this.refreshAccessToken();
          if (accessToken) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return this.instance(originalRequest);
          }

          session.clear();
          window.location.assign(AUTH_ROUTES.login);
        }

        return Promise.reject(this.handleError(error));
      }
    );
  }

  /**
   * A refresh token works once, so requests that fail together share one refresh.
   */
  private refreshAccessToken(): Promise<string | null> {
    this.refreshing ??= this.requestNewTokens().finally(() => {
      this.refreshing = null;
    });
    return this.refreshing;
  }

  private async requestNewTokens(): Promise<string | null> {
    const refreshToken = session.getRefreshToken();
    if (!refreshToken) return null;

    try {
      const response = await this.instance.post<
        ApiEnvelope<{ accessToken: string; refreshToken: string }>
      >(API_ENDPOINTS.auth.refresh, { refreshToken });
      const tokens = response.data.data;
      if (!tokens) return null;

      session.save(tokens);
      return tokens.accessToken;
    } catch {
      return null;
    }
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
      case 403:
        return new ServerError('Bạn không có quyền thực hiện thao tác này', statusCode);
      case 429:
        return new ServerError('Bạn thao tác quá nhanh. Vui lòng thử lại sau một phút.', statusCode);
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
    return response.data?.data as T;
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

import { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { session } from '@/core/auth/session';

export const authInterceptor = (axiosInstance: AxiosInstance) => {
  axiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const excludedPaths = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh'];

      const isExcluded = excludedPaths.some((path) => config.url?.includes(path));

      if (!isExcluded) {
        const token = session.getAccessToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }

      return config;
    },
    (error) => Promise.reject(error)
  );
};

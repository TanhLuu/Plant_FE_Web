import { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';
import { AUTH_COOKIES } from '@/core/constants';

export const authInterceptor = (axiosInstance: AxiosInstance) => {
  axiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const excludedPaths = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh'];

      const isExcluded = excludedPaths.some((path) => config.url?.includes(path));

      if (!isExcluded) {
        const token = Cookies.get(AUTH_COOKIES.accessToken);
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }

      return config;
    },
    (error) => Promise.reject(error)
  );
};

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: false;
  errorCode: string;
  message: string;
  details: Record<string, unknown>;
  timestamp: string;
}

export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

/**
 * TODO: Attach Bearer accessToken from storage & implement single-flight 401 refresh
 * calling POST /api/v1/auth/refresh (Detailed Design Section 3.2).
 */
axiosClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('qrwait_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    // TODO: If status === 401 and not /auth/refresh, perform single-flight refresh token flow.
    return Promise.reject(error);
  }
);

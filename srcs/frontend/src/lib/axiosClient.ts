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
 * CẦN LÀM: Tự động gắn thẻ Bearer accessToken vào mọi request & tự gọi lại
 * POST /api/v1/auth/refresh khi gặp lỗi 401 hết hạn token (Thiết kế chi tiết Mục 3.2).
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
    // CẦN LÀM: Nếu status === 401 và không phải API /auth/refresh, tự động gọi refresh token.
    return Promise.reject(error);
  }
);

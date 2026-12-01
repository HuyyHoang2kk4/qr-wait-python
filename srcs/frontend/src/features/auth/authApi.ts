import { axiosClient } from '@/lib/axiosClient';

export const authApi = {
  register: (payload: {
    email: string;
    password: string;
    displayName: string;
    organizationName: string;
  }) => axiosClient.post('/auth/register', payload),

  login: (payload: { email: string; password: string }) =>
    axiosClient.post('/auth/login', payload),

  loginGoogle: (payload: { idToken: string; organizationName?: string }) =>
    axiosClient.post('/auth/google', payload),

  refresh: (refreshToken: string) => axiosClient.post('/auth/refresh', { refreshToken }),

  logout: (refreshToken: string) => axiosClient.post('/auth/logout', { refreshToken }),
};

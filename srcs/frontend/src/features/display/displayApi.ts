import { axiosClient } from '@/lib/axiosClient';

export const displayApi = {
  getBootstrap: (screenToken: string) => axiosClient.get(`/public/display/${screenToken}`),
};

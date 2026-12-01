import { axiosClient } from '@/lib/axiosClient';

export const analyticsApi = {
  getOverview: (params: { branchId?: string; queueId?: string; from: string; to: string }) =>
    axiosClient.get('/analytics/overview', { params }),
  exportCsv: (params: { branchId?: string; queueId?: string; from: string; to: string }) =>
    axiosClient.get('/analytics/export', { params, responseType: 'blob' }),
};

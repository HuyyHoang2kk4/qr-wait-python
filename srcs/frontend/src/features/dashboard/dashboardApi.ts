import { axiosClient } from '@/lib/axiosClient';

export const dashboardApi = {
  getBranches: () => axiosClient.get('/branches'),
  getQueues: (branchId: string) => axiosClient.get(`/branches/${branchId}/queues`),
  getOverview: (params: { branchId?: string; from: string; to: string }) =>
    axiosClient.get('/analytics/overview', { params }),
};

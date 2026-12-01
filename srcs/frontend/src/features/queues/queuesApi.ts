import { axiosClient } from '@/lib/axiosClient';

export const queuesApi = {
  listQueues: (branchId: string) => axiosClient.get(`/branches/${branchId}/queues`),
  createQueue: (branchId: string, payload: Record<string, unknown>) =>
    axiosClient.post(`/branches/${branchId}/queues`, payload),
  updateQueue: (queueId: string, payload: Record<string, unknown>) =>
    axiosClient.put(`/queues/${queueId}`, payload),
  updateStatus: (queueId: string, status: 'OPEN' | 'PAUSED' | 'CLOSED') =>
    axiosClient.patch(`/queues/${queueId}/status`, { status }),
  resetSession: (queueId: string) =>
    axiosClient.post(`/queues/${queueId}/sessions/reset`, { confirmExpirePending: true }),
  listCounters: (branchId: string) => axiosClient.get(`/branches/${branchId}/counters`),
};

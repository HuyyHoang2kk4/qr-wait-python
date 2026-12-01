import { axiosClient } from '@/lib/axiosClient';

export const staffApi = {
  getQueueState: (queueId: string, counterId?: string) =>
    axiosClient.get(`/staff/queues/${queueId}/state`, { params: { counterId } }),
  callNext: (queueId: string, counterId: string) =>
    axiosClient.post(`/staff/queues/${queueId}/call-next`, { counterId }),
  recall: (ticketId: string, version: number) =>
    axiosClient.post(`/staff/tickets/${ticketId}/recall`, { version }),
  serve: (ticketId: string, version: number) =>
    axiosClient.post(`/staff/tickets/${ticketId}/serve`, { version }),
  complete: (ticketId: string, version: number) =>
    axiosClient.post(`/staff/tickets/${ticketId}/complete`, { version }),
  markNoShow: (ticketId: string, version: number) =>
    axiosClient.post(`/staff/tickets/${ticketId}/noshow`, { version }),
  restoreNoShow: (ticketId: string, version: number) =>
    axiosClient.post(`/staff/tickets/${ticketId}/restore`, { version }),
  transfer: (ticketId: string, payload: Record<string, unknown>) =>
    axiosClient.post(`/staff/tickets/${ticketId}/transfer`, payload),
  createWalkin: (queueId: string, payload: { displayName: string; partySize: number; notes?: string }) =>
    axiosClient.post(`/staff/queues/${queueId}/walkin`, payload),
};

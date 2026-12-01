import { axiosClient } from '@/lib/axiosClient';

export const trackingApi = {
  getTicket: (ticketId: string, deviceToken: string) =>
    axiosClient.get(`/public/tickets/${ticketId}`, {
      headers: { 'X-Device-Token': deviceToken },
    }),
  acknowledgeArrival: (ticketId: string, deviceToken: string) =>
    axiosClient.post(
      `/public/tickets/${ticketId}/ack`,
      {},
      { headers: { 'X-Device-Token': deviceToken } }
    ),
  cancelTicket: (ticketId: string, deviceToken: string, reason?: string) =>
    axiosClient.post(
      `/public/tickets/${ticketId}/cancel`,
      { reason },
      { headers: { 'X-Device-Token': deviceToken } }
    ),
};

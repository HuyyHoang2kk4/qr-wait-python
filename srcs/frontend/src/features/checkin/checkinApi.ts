import { axiosClient } from '@/lib/axiosClient';

export const checkinApi = {
  getContext: (qrToken: string, deviceToken: string) =>
    axiosClient.get(`/public/checkin/${qrToken}`, {
      headers: { 'X-Device-Token': deviceToken },
    }),

  createTicket: (payload: {
    qrToken: string;
    displayName: string;
    notes?: string;
    partySize: number;
    deviceToken: string;
    latitude?: number;
    longitude?: number;
  }) => axiosClient.post('/public/tickets', payload),
};

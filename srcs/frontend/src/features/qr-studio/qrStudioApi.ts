import { axiosClient } from '@/lib/axiosClient';

export const qrStudioApi = {
  rotateQr: (queueId: string) => axiosClient.post(`/queues/${queueId}/qr/rotate`),
  downloadPoster: (queueId: string, params: { format: 'pdf' | 'png'; paper: 'A4' | 'A5' | 'DESK'; accentColor?: string }) =>
    axiosClient.get(`/queues/${queueId}/qr/poster`, { params, responseType: 'blob' }),
  updateGeo: (branchId: string, payload: { isGeoEnabled: boolean; gpsRadiusMeters: number }) =>
    axiosClient.patch(`/branches/${branchId}/geo`, payload),
};

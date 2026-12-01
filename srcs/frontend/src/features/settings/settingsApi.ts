import { axiosClient } from '@/lib/axiosClient';

export const settingsApi = {
  getOrganization: () => axiosClient.get('/organization'),
  updateOrganization: (payload: { name: string; timezone: string }) =>
    axiosClient.put('/organization', payload),
  uploadLogo: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosClient.post('/organization/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  listUsers: (branchId?: string) => axiosClient.get('/users', { params: { branchId } }),
  createUser: (payload: Record<string, unknown>) => axiosClient.post('/users', payload),
  updateUserStatus: (userId: string, isActive: boolean) =>
    axiosClient.patch(`/users/${userId}/status`, { isActive }),
  createScreenToken: (branchId: string) =>
    axiosClient.post(`/branches/${branchId}/screen-tokens`),
  updateTts: (branchId: string, ttsEnabled: boolean) =>
    axiosClient.patch(`/branches/${branchId}/tts`, { ttsEnabled }),
};

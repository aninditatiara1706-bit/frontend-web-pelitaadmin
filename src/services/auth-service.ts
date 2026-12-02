import { apiRequest } from '../lib/api';
import type { ApiUser } from '../types/api';

export const authService = {
  async getCurrentUser(signal?: AbortSignal): Promise<ApiUser> {
    const response = await apiRequest<ApiUser>('/auth/me', { signal });
    return response.data;
  },

  async logout(): Promise<void> {
    await apiRequest<null>('/auth/logout', { method: 'POST' });
  },
};

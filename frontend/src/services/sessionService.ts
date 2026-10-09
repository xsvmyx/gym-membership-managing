import { apiClient } from './api';
import type { CheckInPayload, SessionLog } from '../types';


export const sessionService = {
  async checkIn(payload: CheckInPayload): Promise<SessionLog> {
    const response = await apiClient.post<SessionLog>('/sessions/check-in', {
      duration: 60,
      ...payload,
    });
    return response.data;
  },

  async listSessions(params?: {
    member_id?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<SessionLog[]> {
    const response = await apiClient.get<SessionLog[]>('/sessions', { params });
    return response.data;
  },

  async deleteSession(id: string): Promise<void> {
    await apiClient.delete(`/sessions/${id}`);
  },
};

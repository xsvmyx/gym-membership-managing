import { apiClient } from './api';
import type { Subscription, SubscriptionCreatePayload } from '../types';


export const subscriptionService = {
  async createSubscription(payload: SubscriptionCreatePayload): Promise<Subscription> {
    const response = await apiClient.post<Subscription>('/subscriptions', payload);
    return response.data;
  },

  async listSubscriptions(): Promise<Subscription[]> {
    const response = await apiClient.get<Subscription[]>('/subscriptions');
    return response.data;
  },


  async getSubscriptionsByMember(memberId: string): Promise<Subscription[]> {
    const response = await apiClient.get<Subscription[]>(`/subscriptions/member/${memberId}`);
    return response.data;
  },

  async updateSubscription(
    id: string,
    payload: Partial<{
      plan_type: string;
      total_sessions: number | null;
      remaining_sessions: number;
      is_active: boolean;
    }>
  ): Promise<Subscription> {
    const response = await apiClient.put<Subscription>(`/subscriptions/${id}`, payload);
    return response.data;
  },

  async deleteSubscription(id: string): Promise<void> {
    await apiClient.delete(`/subscriptions/${id}`);
  },
};

import { apiClient } from './api';
import type { Member, MemberCreatePayload, MemberDetail, MemberUpdatePayload } from '../types';


export const memberService = {
  async listMembers(search?: string): Promise<Member[]> {
    const params = search?.trim() ? { search: search.trim() } : {};
    const response = await apiClient.get<Member[]>('/members', { params });
    return response.data;
  },

  async getMemberById(id: string): Promise<MemberDetail> {
    const response = await apiClient.get<MemberDetail>(`/members/${id}`);
    return response.data;
  },

  async createMember(payload: MemberCreatePayload): Promise<Member> {
    const response = await apiClient.post<Member>('/members', payload);
    return response.data;
  },

  async updateMember(id: string, payload: MemberUpdatePayload): Promise<Member> {
    const response = await apiClient.put<Member>(`/members/${id}`, payload);
    return response.data;
  },

  async deleteMember(id: string): Promise<void> {
    await apiClient.delete(`/members/${id}`);
  },
};

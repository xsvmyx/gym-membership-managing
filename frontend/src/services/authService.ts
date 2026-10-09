import { apiClient } from './api';
import type { AuthResponse, User } from '../types';


export const authService = {
  async login(credentials: { email: string; password: string }): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    if (response.data.access_token) {
      localStorage.setItem('gym_auth_token', response.data.access_token);
      if (response.data.user) {
        localStorage.setItem('gym_auth_user', JSON.stringify(response.data.user));
      }
    }
    return response.data;
  },

  logout(): void {
    localStorage.removeItem('gym_auth_token');
    localStorage.removeItem('gym_auth_user');
    window.dispatchEvent(new Event('gym_auth_logout'));
  },

  getToken(): string | null {
    return localStorage.getItem('gym_auth_token');
  },

  getUser(): User | null {
    const raw = localStorage.getItem('gym_auth_user');
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('gym_auth_token');
  },
};

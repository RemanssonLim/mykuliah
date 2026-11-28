import api from './api';
import type { AuthUser } from '@/types';

interface LoginResult {
  id: number;
  role: string;
  fullName: string;
  email: string;
  needsValidation: boolean;
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResult> {
    return api.post('/auth/login', { email, password });
  },
  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },
  async me(): Promise<AuthUser> {
    return api.get('/auth/me');
  },
};

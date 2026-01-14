import apiClient from './api-client';
import { User, UserRole } from '@/types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: UserRole;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/login', credentials);
    const { user, accessToken } = response.data;
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', accessToken);
    }
    return { user, accessToken };
  },

  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/register', data);
    const { user, accessToken } = response.data;
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', accessToken);
    }
    return { user, accessToken };
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
      }
    }
  },

  refresh: async (): Promise<{ accessToken: string }> => {
    const response = await apiClient.post('/auth/refresh', {});
    const { accessToken } = response.data;
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', accessToken);
    }
    return { accessToken };
  },
};

export const getRoleDashboard = (role: UserRole): string => {
  switch (role) {
    case UserRole.CONTRACTOR:
      return '/contractor/projects';
    case UserRole.WORKER:
      return '/worker/tasks';
    case UserRole.OWNER:
      return '/owner/projects';
    default:
      return '/login';
  }
};

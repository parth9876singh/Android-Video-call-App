import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'vybe_auth_token';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === 'android' ? 'http://10.42.97.233:5000' : 'http://localhost:5000');

export interface ApiUser {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  isOnline?: boolean;
}

export interface ApiCall {
  _id: string;
  caller: ApiUser;
  receiver: ApiUser;
  status: 'ringing' | 'accepted' | 'rejected' | 'missed' | 'ended' | 'failed';
  duration: number;
  createdAt: string;
}

export async function getStoredToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setStoredToken(token: string | null): Promise<void> {
  if (token) {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } else {
    await AsyncStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = await getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data as T;
}

export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; user: ApiUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string) =>
    request<{ token: string; user: ApiUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  logout: () =>
    request<{ success: boolean }>('/api/auth/logout', { method: 'POST' }),

  me: () => request<{ user: ApiUser }>('/api/auth/me'),
};

export const userApi = {
  getMe: () => request<{ user: ApiUser }>('/api/users/me'),

  updateMe: (payload: { name?: string; avatar?: string }) =>
    request<{ user: ApiUser }>('/api/users/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  searchUsers: (query: string) =>
    request<{ users: ApiUser[] }>(
      `/api/users/search?q=${encodeURIComponent(query)}`,
    ),

  getRecentCalls: () => request<{ calls: ApiCall[] }>('/api/users/calls'),
};

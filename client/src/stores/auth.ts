import { defineStore } from 'pinia';
import axios from 'axios';

export interface UserVm {
  id: string;
  email: string;
  role: 'admin' | 'observer' | 'teacher';
  displayName?: string | null;
}

interface AuthState {
  token: string | null;
  user: UserVm | null;
}

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({ token: localStorage.getItem('token'), user: JSON.parse(localStorage.getItem('user') || 'null') }),
  getters: {
    isAuthenticated: (s) => Boolean(s.token && s.user),
    authHeader: (s) => (s.token ? { Authorization: `Bearer ${s.token}` } : {}),
  },
  actions: {
    async register(email: string, password: string, displayName?: string) {
      const { data } = await axios.post(`${API_URL}/auth/register`, { email, password, displayName });
      this.setSession(data.token, data.user);
    },
    async login(email: string, password: string) {
      const { data } = await axios.post(`${API_URL}/auth/login`, { email, password });
      this.setSession(data.token, data.user);
    },
    setSession(token: string, user: UserVm) {
      this.token = token; this.user = user;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    },
    logout() {
      this.token = null; this.user = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    googleLoginUrl() {
      const base = API_URL.replace(/\/$/, '');
      return `${base}/auth/google`;
    }
  }
});

import { create } from 'zustand';
import { apiFetch } from '../lib/api';

export const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('tryoutella_user') || 'null'),
  token: localStorage.getItem('tryoutella_token') || null,

  setAuth: (token, user) => {
    localStorage.setItem('tryoutella_token', token);
    localStorage.setItem('tryoutella_user', JSON.stringify(user));
    set({ token, user });
  },

  logout: () => {
    localStorage.removeItem('tryoutella_token');
    localStorage.removeItem('tryoutella_user');
    set({ token: null, user: null });
  },

  refreshMe: async () => {
    try {
      const { user } = await apiFetch('/auth/me');
      localStorage.setItem('tryoutella_user', JSON.stringify(user));
      set({ user });
    } catch {
      localStorage.removeItem('tryoutella_token');
      localStorage.removeItem('tryoutella_user');
      set({ token: null, user: null });
    }
  },
}));

import { create } from 'zustand';
import api from '../services/api';

export const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('pc_user') || 'null'),
  tokens: JSON.parse(localStorage.getItem('pc_tokens') || 'null'),
  isAuth: !!localStorage.getItem('pc_user'),

  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const { user, tokens } = data.data;
    localStorage.setItem('pc_user', JSON.stringify(user));
    localStorage.setItem('pc_tokens', JSON.stringify(tokens));
    set({ user, tokens, isAuth: true });
    return user;
  },

  register: async (formData) => {
    const { data } = await api.post('/auth/register', formData);
    const { user, tokens, walletAddress, mnemonic } = data.data;
    localStorage.setItem('pc_user', JSON.stringify(user));
    localStorage.setItem('pc_tokens', JSON.stringify(tokens));
    set({ user, tokens, isAuth: true });
    return { user, walletAddress, mnemonic };
  },

  logout: () => {
    localStorage.removeItem('pc_user');
    localStorage.removeItem('pc_tokens');
    set({ user: null, tokens: null, isAuth: false });
  },

  getMe: async () => {
    const { data } = await api.get('/auth/me');
    set({ user: data.data.user });
    localStorage.setItem('pc_user', JSON.stringify(data.data.user));
    return data.data.user;
  },
}));

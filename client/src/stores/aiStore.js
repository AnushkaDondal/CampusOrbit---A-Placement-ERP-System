import { create } from 'zustand';
import api from '../services/api';

export const useAiStore = create((set) => ({
  shortlists: [],
  currentShortlist: null,
  isFiltering: false,
  isLoading: false,

  runFilter: async (driveId) => {
    set({ isFiltering: true });
    try {
      const { data } = await api.post(`/ai/filter/${driveId}`);
      set({ currentShortlist: data.data.shortlist, isFiltering: false });
      return data.data.shortlist;
    } catch (err) {
      set({ isFiltering: false });
      throw err;
    }
  },

  fetchShortlists: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get('/ai/shortlists');
      set({ shortlists: data.data.shortlists, isLoading: false });
    } catch { set({ isLoading: false }); }
  },

  fetchShortlist: async (id) => {
    set({ isLoading: true });
    try {
      const { data } = await api.get(`/ai/shortlists/${id}`);
      set({ currentShortlist: data.data.shortlist, isLoading: false });
    } catch { set({ isLoading: false }); }
  },
}));

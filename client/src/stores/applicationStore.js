import { create } from 'zustand';
import api from '../services/api';

export const useApplicationStore = create((set) => ({
  myApps: [],
  allApps: [],
  isLoading: false,

  fetchMyApps: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get('/applications/my');
      set({ myApps: data.data });
    } finally {
      set({ isLoading: false });
    }
  },

  apply: async (driveId, additionalNotes = '') => {
    const { data } = await api.post('/applications', { driveId, additionalNotes });
    return data.data;
  },

  fetchDriveApplications: async (driveId) => {
    const { data } = await api.get(`/drives/${driveId}/applications`);
    set({ allApps: data.data });
    return data.data;
  },

  updateStatus: async (id, status) => {
    const { data } = await api.put(`/applications/${id}/status`, { status });
    return data.data;
  },

  shortlist: async (id) => {
    const { data } = await api.post(`/applications/${id}/shortlist`);
    return data.data;
  },

  select: async (id, offer) => {
    const { data } = await api.post(`/applications/${id}/select`, offer);
    return data.data;
  },

  reject: async (id) => {
    const { data } = await api.post(`/applications/${id}/reject`);
    return data.data;
  },
}));

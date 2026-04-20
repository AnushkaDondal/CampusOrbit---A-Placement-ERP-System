import { create } from 'zustand';
import api from '../services/api';

export const useDriveStore = create((set) => ({
  drives: [],
  currentDrive: null,
  pagination: null,
  isLoading: false,

  fetchDrives: async (params = {}) => {
    set({ isLoading: true });
    try {
      const { data } = await api.get('/drives', { params });
      set({ drives: data.data, pagination: data.pagination });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchDrive: async (id) => {
    const { data } = await api.get(`/drives/${id}`);
    set({ currentDrive: data.data });
    return data.data;
  },

  createDrive: async (driveData) => {
    const { data } = await api.post('/drives', driveData);
    return data.data;
  },

  updateDrive: async (id, driveData) => {
    const { data } = await api.put(`/drives/${id}`, driveData);
    return data.data;
  },

  closeDrive: async (id) => {
    const { data } = await api.post(`/drives/${id}/close`);
    return data.data;
  },

  deleteDrive: async (id) => {
    const { data } = await api.delete(`/drives/${id}`);
    return data.data;
  },
}));

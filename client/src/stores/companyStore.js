import { create } from 'zustand';
import api from '../services/api';

export const useCompanyStore = create((set) => ({
  dashboard: null,
  drives: [],
  applicants: [],
  isLoading: false,

  fetchDashboard: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get('/company/dashboard');
      set({ dashboard: data.data, isLoading: false });
    } catch { set({ isLoading: false }); }
  },

  fetchDrives: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get('/company/drives');
      set({ drives: data.data.drives, isLoading: false });
    } catch { set({ isLoading: false }); }
  },

  fetchApplicants: async (driveId) => {
    set({ isLoading: true });
    try {
      const { data } = await api.get(`/company/drives/${driveId}/applicants`);
      set({ applicants: data.data.applications, isLoading: false });
    } catch { set({ isLoading: false }); }
  },
}));

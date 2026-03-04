import { create } from 'zustand';
import api from '../services/api';

export const useIntegrityStore = create((set) => ({
  result: null,
  anchors: [],
  isVerifying: false,

  verifyRecord: async (entityType, entityId) => {
    set({ isVerifying: true, result: null });
    try {
      const { data } = await api.post('/verify/record', { entityType, entityId });
      set({ result: data.data });
      return data.data;
    } finally {
      set({ isVerifying: false });
    }
  },

  fetchAnchors: async () => {
    const { data } = await api.get('/integrity/anchors');
    set({ anchors: data.data });
    return data.data;
  },

  anchorDrive: async (driveId) => {
    const { data } = await api.post(`/integrity/anchor/${driveId}`);
    return data.data;
  },
}));

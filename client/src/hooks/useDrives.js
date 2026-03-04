import { useEffect } from 'react';
import { useDriveStore } from '../stores/driveStore';

export function useDrives(params) {
  const store = useDriveStore();
  useEffect(() => { store.fetchDrives(params); }, [JSON.stringify(params)]);
  return store;
}

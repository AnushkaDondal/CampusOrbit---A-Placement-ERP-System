import { useIntegrityStore } from '../stores/integrityStore';

export function useIntegrity() {
  return useIntegrityStore();
}

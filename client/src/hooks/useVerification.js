import { useState, useRef, useEffect } from 'react';
import api from '../services/api';

export function useVerification() {
  const [steps, setSteps] = useState([]);
  const [status, setStatus] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const verify = async (entityType, entityId) => {
    setIsVerifying(true);
    setSteps([]);
    setStatus(null);

    const stepLabels = ['Recomputing hash...', 'Checking Merkle tree...', 'Verifying on-chain...', 'Validating signature...'];
    const stepKeys = ['hashValid', 'merkleValid', 'chainValid', 'signatureValid'];

    try {
      const { data } = await api.post('/verify/record', { entityType, entityId });
      const result = data.data;

      // Reveal steps with delay for animation
      for (let i = 0; i < stepLabels.length; i++) {
        await new Promise(r => setTimeout(r, 400));
        if (!mountedRef.current) return null;
        setSteps(prev => [...prev, { label: stepLabels[i], valid: result[stepKeys[i]] }]);
      }
      if (mountedRef.current) setStatus(result.status);
      return result;
    } catch (err) {
      if (mountedRef.current) setStatus('ERROR');
      return null;
    } finally {
      if (mountedRef.current) setIsVerifying(false);
    }
  };

  return { verify, steps, status, isVerifying };
}

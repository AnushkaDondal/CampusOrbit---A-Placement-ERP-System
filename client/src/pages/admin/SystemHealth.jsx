import { useEffect, useState } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import api from '../../services/api';

export default function SystemHealth() {
  const [health, setHealth] = useState(null);
  const [checking, setChecking] = useState(false);

  const check = async () => {
    setChecking(true);
    try {
      const r = await api.get('/health');
      setHealth(r.data.data);
    } finally { setChecking(false); }
  };

  useEffect(() => { check(); }, []);

  return (
    <div className="space-y-6 max-w-lg">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">System Health</h1>
        <button type="button" onClick={check} className="text-accent hover:text-accent-glow transition-colors">
          <RefreshCw className={`w-5 h-5 ${checking ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {health && (
        <div className="space-y-4">
          {[['PlaceChain Server', health.server === 'ok'], ['ChainCraft Service', health.chaincraft !== 'unreachable']].map(([label, ok]) => (
            <GlassCard key={label} className="p-4 flex items-center gap-4">
              {ok ? <CheckCircle className="w-6 h-6 text-verified" /> : <XCircle className="w-6 h-6 text-tampered" />}
              <div>
                <div className="font-medium">{label}</div>
                <div className={`text-xs ${ok ? 'text-verified' : 'text-tampered'}`}>{ok ? 'Operational' : 'Unreachable'}</div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

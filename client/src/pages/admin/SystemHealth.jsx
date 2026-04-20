import { useEffect, useState } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { CheckCircle, XCircle, RefreshCw, AlertTriangle } from 'lucide-react';
import api from '../../services/api';

export default function SystemHealth() {
  const [health, setHealth] = useState(null);
  const [checking, setChecking] = useState(false);
  const [walletStats, setWalletStats] = useState(null);

  const check = async () => {
    setChecking(true);
    try {
      const [healthRes, usersRes] = await Promise.all([
        api.get('/health'),
        api.get('/admin/users').catch(() => null),
      ]);
      setHealth(healthRes.data.data);
      if (usersRes?.data?.data) {
        const users = usersRes.data.data;
        const missing = users.filter(u => !u.walletAddress);
        setWalletStats({ total: users.length, missingWallet: missing.length });
      }
    } finally { setChecking(false); }
  };

  useEffect(() => { check(); }, []);

  const ccOk = health && health.chaincraft !== 'unreachable';

  return (
    <div className="space-y-6 max-w-xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">System Health</h1>
        <button type="button" onClick={check} className="text-indigo-600 hover:text-indigo-700 transition-colors">
          <RefreshCw className={`w-5 h-5 ${checking ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {health && (
        <div className="space-y-4">
          {[
            ['PlaceChain Server', health.server === 'ok'],
            ['ChainCraft Service', ccOk],
          ].map(([label, ok]) => (
            <GlassCard key={label} className="p-4 flex items-center gap-4">
              {ok ? <CheckCircle className="w-6 h-6 text-green-600" /> : <XCircle className="w-6 h-6 text-red-500" />}
              <div>
                <div className="font-medium text-gray-900">{label}</div>
                <div className={`text-xs ${ok ? 'text-green-600' : 'text-red-500'}`}>{ok ? 'Operational' : 'Unreachable'}</div>
              </div>
            </GlassCard>
          ))}

          {!ccOk && health.details && (
            <GlassCard className="p-4 border-amber-200 bg-amber-50">
              <div className="flex gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-amber-800 text-sm">Troubleshooting</div>
                  <p className="text-xs text-amber-700 mt-1">{health.details}</p>
                  {health.chaincraftUrl && (
                    <p className="text-xs text-amber-600 mt-1 font-mono">URL: {health.chaincraftUrl}</p>
                  )}
                  <ul className="text-xs text-amber-700 mt-2 list-disc list-inside space-y-0.5">
                    <li>Verify the ChainCraft server is running</li>
                    <li>Check CHAINCRAFT_BASE_URL and CHAINCRAFT_API_KEY in .env</li>
                    <li>Core features (drives, applications, profiles) still work without ChainCraft</li>
                    <li>Affected: NFT minting, wallet creation, integrity anchoring, credential verification</li>
                    <li>Student applications will proceed without blockchain hashing until ChainCraft is restored</li>
                  </ul>
                </div>
              </div>
            </GlassCard>
          )}

          {walletStats?.missingWallet > 0 && (
            <GlassCard className="p-4 border-amber-200 bg-amber-50">
              <div className="flex gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-amber-800 text-sm">Missing Wallets</div>
                  <p className="text-xs text-amber-700 mt-1">
                    {walletStats.missingWallet} of {walletStats.total} users have no blockchain wallet.
                    Go to <span className="font-semibold">User Management</span> to create wallets.
                  </p>
                </div>
              </div>
            </GlassCard>
          )}
        </div>
      )}
    </div>
  );
}

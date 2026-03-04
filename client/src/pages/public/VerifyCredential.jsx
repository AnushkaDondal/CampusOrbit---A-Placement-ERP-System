import { useState } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import { CheckCircle, XCircle } from 'lucide-react';
import api from '../../services/api';

export default function VerifyCredential() {
  const [tokenId, setTokenId] = useState('');
  const [contractAddress, setContractAddress] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const verify = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/credentials/verify', { tokenId, contractAddress });
      setResult(data.data);
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-accent to-accent-secondary bg-clip-text text-transparent">
          Verify Credential
        </h1>
        <p className="text-gray-400 mt-2">Verify a placement NFT credential on-chain</p>
      </div>

      <GlassCard className="p-8 space-y-4">
        <div>
          <label className="text-sm text-gray-400">Contract Address</label>
          <input value={contractAddress} onChange={e => setContractAddress(e.target.value)} placeholder="0x..."
            className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm font-mono" />
        </div>
        <div>
          <label className="text-sm text-gray-400">Token ID</label>
          <input value={tokenId} onChange={e => setTokenId(e.target.value)} placeholder="Enter token ID"
            className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm" />
        </div>
        <NeonButton onClick={verify} disabled={loading || !tokenId} className="w-full">
          {loading ? 'Verifying...' : 'Verify Credential'}
        </NeonButton>
      </GlassCard>

      {result && (
        <GlassCard className={`p-6 border-2 ${result.valid ? 'border-verified/50' : 'border-tampered/50'}`}>
          <div className="flex items-center gap-4 mb-4">
            {result.valid ? <CheckCircle className="w-10 h-10 text-verified" /> : <XCircle className="w-10 h-10 text-tampered" />}
            <div>
              <div className={`text-xl font-bold ${result.valid ? 'text-verified' : 'text-tampered'}`}>
                {result.valid ? 'AUTHENTIC CREDENTIAL' : 'INVALID CREDENTIAL'}
              </div>
            </div>
          </div>
          {result.metadata && (
            <div className="grid grid-cols-2 gap-3 text-sm mt-4">
              {Object.entries(result.metadata).slice(0, 6).map(([k, v]) => (
                <div key={k}><span className="text-gray-400 capitalize">{k}: </span><span>{v}</span></div>
              ))}
            </div>
          )}
        </GlassCard>
      )}
    </div>
  );
}

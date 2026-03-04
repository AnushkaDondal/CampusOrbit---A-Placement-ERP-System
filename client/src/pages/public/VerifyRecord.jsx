import { useState } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import { IntegrityBadge } from '../../components/ui/IntegrityBadge';
import api from '../../services/api';

export default function VerifyRecord() {
  const [entityType, setEntityType] = useState('application');
  const [entityId, setEntityId] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const verify = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/verify/record', { entityType, entityId });
      setResult(data.data);
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-accent to-accent-secondary bg-clip-text text-transparent">
          Verify Record
        </h1>
        <p className="text-gray-400 mt-2">Enter a record ID to verify its blockchain integrity</p>
      </div>

      <GlassCard className="p-8 space-y-4">
        <div>
          <label className="text-sm text-gray-400">Record Type</label>
          <select value={entityType} onChange={e => setEntityType(e.target.value)}
            className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm">
            <option value="application">Application</option>
            <option value="drive">Drive</option>
          </select>
        </div>
        <div>
          <label className="text-sm text-gray-400">Record ID</label>
          <input value={entityId} onChange={e => setEntityId(e.target.value)} placeholder="MongoDB ObjectId"
            className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm font-mono" />
        </div>
        <NeonButton onClick={verify} disabled={loading || !entityId} className="w-full">
          {loading ? 'Verifying on blockchain...' : 'Verify Record'}
        </NeonButton>
      </GlassCard>

      {result && (
        <GlassCard className="p-6 space-y-4">
          <IntegrityBadge status={result.status} />
          <div className="space-y-2 text-sm">
            {[['Hash Check', result.hashValid], ['Merkle Check', result.merkleValid], ['Chain Check', result.chainValid], ['Signature Check', result.signatureValid]].map(([label, val]) => (
              <div key={label} className="flex justify-between">
                <span className="text-gray-400">{label}</span>
                <span className={val === true ? 'text-verified' : val === false ? 'text-tampered' : 'text-gray-400'}>
                  {val === true ? '✓ Pass' : val === false ? '✗ Fail' : 'N/A'}
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import { ChainTxLink } from '../../components/ui/ChainTxLink';
import api from '../../services/api';

export default function MyCredentials() {
  const [credentials, setCredentials] = useState([]);

  useEffect(() => {
    api.get('/credentials/my').then(r => setCredentials(r.data.data));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Placement Credentials</h1>
      <div className="grid grid-cols-2 gap-6">
        {credentials.map(cred => (
          <GlassCard key={cred._id} className="p-6 space-y-4">
            <div className="flex justify-between">
              <div>
                <h3 className="font-semibold">{cred.driveId?.company?.name}</h3>
                <p className="text-sm text-gray-400">{cred.offer?.role} · {cred.offer?.package} LPA</p>
              </div>
              <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center text-2xl">🎓</div>
            </div>
            <div className="text-xs text-gray-400">
              Token #{cred.offer?.nftTokenId}
            </div>
            <div className="flex gap-2">
              <NeonButton variant="secondary" className="text-xs" disabled={!cred.offer?.nftTokenId} onClick={() => window.open(`/api/credentials/qr/${cred.offer?.nftTokenId}`)}>
                View QR
              </NeonButton>
            </div>
          </GlassCard>
        ))}
        {credentials.length === 0 && (
          <div className="col-span-2 text-center py-16 text-gray-400">
            No credentials yet. Get placed to receive your NFT credential.
          </div>
        )}
      </div>
    </div>
  );
}

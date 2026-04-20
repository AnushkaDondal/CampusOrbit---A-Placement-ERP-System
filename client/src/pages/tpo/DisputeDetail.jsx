import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function DisputeDetail() {
  const { id } = useParams();
  const [dispute, setDispute] = useState(null);

  const load = () => api.get(`/disputes/${id}`).then(r => setDispute(r.data.data));
  useEffect(() => { load(); }, [id]);

  const vote = async (voteValue) => {
    try { await api.post(`/disputes/${id}/vote`, { voteValue, reason: 'Reviewed by TPO' }); load(); toast.success('Vote cast on-chain'); }
    catch {}
  };

  if (!dispute) return null;
  const forVotes = dispute.votes?.filter(v => v.vote === 'for').length || 0;
  const againstVotes = dispute.votes?.filter(v => v.vote === 'against').length || 0;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{dispute.title}</h1>
        <StatusBadge status={dispute.status} />
      </div>
      <GlassCard className="p-6 space-y-4">
        <p className="text-sm text-gray-600">{dispute.description}</p>
        <div className="text-xs text-gray-400 space-y-1">
          <div>Raised by: {dispute.studentId?.name}</div>
          <div>Drive: {dispute.driveId?.title || '—'} — {dispute.driveId?.companyId?.companyProfile?.companyName || dispute.driveId?.companyId?.name || ''}</div>
        </div>
      </GlassCard>
      <GlassCard className="p-6 space-y-4">
        <h2 className="font-semibold">Votes</h2>
        <div className="flex gap-4 items-center">
          <div className="flex-1 bg-verified/20 rounded-full h-2">
            <div className="h-2 rounded-full bg-verified" style={{ width: `${forVotes / Math.max(forVotes + againstVotes, 1) * 100}%` }} />
          </div>
          <span className="text-xs text-gray-400">{forVotes} for · {againstVotes} against</span>
        </div>
        <div className="flex gap-3">
          <NeonButton onClick={() => vote('for')}>Vote For</NeonButton>
          <NeonButton variant="danger" onClick={() => vote('against')}>Vote Against</NeonButton>
        </div>
      </GlassCard>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useApplicationStore } from '../../stores/applicationStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ROUND_STATUSES = ['pending', 'cleared', 'eliminated'];

export default function RoundManagement() {
  const { id: driveId } = useParams();
  const { allApps, fetchDriveApplications } = useApplicationStore();
  const [roundNum, setRoundNum] = useState(1);
  const [roundStatuses, setRoundStatuses] = useState({});

  useEffect(() => {
    if (driveId) fetchDriveApplications(driveId);
  }, [driveId]);

  const updateRound = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}/round`, { roundIndex: roundNum, status });
      toast.success('Round status updated');
      setRoundStatuses(prev => ({ ...prev, [appId]: status }));
    } catch {}
  };

  const shortlisted = allApps.filter(a => a.status === 'shortlisted' || a.status === 'in-round');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold">Round Management</h1>
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-sm">Round</span>
          <select value={roundNum} onChange={e => setRoundNum(+e.target.value)}
            className="bg-gray-100 border border-gray-200 rounded-xl px-3 py-1.5 text-sm">
            {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {shortlisted.map(app => (
          <GlassCard key={app._id} className="p-4 flex items-center justify-between">
            <div>
              <div className="font-medium text-sm">{app.studentId?.name}</div>
              <div className="text-xs text-gray-400">{app.studentId?.profile?.branch} · CGPA {(() => { const yw = app.studentId?.profile?.yearWiseCgpa; if (!yw) return '—'; const vals = Object.values(yw).filter(v => v > 0); return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : '—'; })()}</div>
            </div>
            <div className="flex gap-2">
              {ROUND_STATUSES.map(s => (
                <button key={s} onClick={() => updateRound(app._id, s)}
                  className={`text-xs px-3 py-1 rounded-lg border capitalize transition-colors ${roundStatuses[app._id] === s ? 'bg-accent text-white border-accent' : 'border-gray-200 text-gray-400 hover:border-accent/50'}`}>
                  {s}
                </button>
              ))}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

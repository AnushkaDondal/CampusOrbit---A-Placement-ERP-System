import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDriveStore } from '../../stores/driveStore';
import { useApplicationStore } from '../../stores/applicationStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ChainTxLink } from '../../components/ui/ChainTxLink';
import toast from 'react-hot-toast';

export default function DriveDetail() {
  const { id } = useParams();
  const { currentDrive, fetchDrive } = useDriveStore();
  const { apply } = useApplicationStore();

  useEffect(() => { fetchDrive(id); }, [id]);

  if (!currentDrive) return <div className="text-gray-400">Loading...</div>;

  const handleApply = async () => {
    try { await apply(id); toast.success('Applied successfully!'); }
    catch {}
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{currentDrive.title}</h1>
          <p className="text-gray-400">{currentDrive.company?.name}</p>
        </div>
        <StatusBadge status={currentDrive.status} />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <h2 className="font-semibold mb-4">Eligibility</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-400">Min CGPA</span><span>{currentDrive.eligibility?.minCgpa}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Max Backlogs</span><span>{currentDrive.eligibility?.maxBacklogs}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Branches</span><span>{currentDrive.eligibility?.allowedBranches?.join(', ') || 'All'}</span></div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h2 className="font-semibold mb-4">Timeline</h2>
          <div className="space-y-2 text-sm">
            {currentDrive.timeline?.registrationEnd && (
              <div className="flex justify-between">
                <span className="text-gray-400">Registration ends</span>
                <span>{new Date(currentDrive.timeline.registrationEnd).toLocaleDateString()}</span>
              </div>
            )}
            {currentDrive.anchor?.anchorTx && <ChainTxLink txHash={currentDrive.anchor.anchorTx} label="Anchored on chain" />}
          </div>
        </GlassCard>
      </div>

      {currentDrive.roles?.map((role, i) => (
        <GlassCard key={role.title || i} className="p-6">
          <h3 className="font-medium">{role.title}</h3>
          <p className="text-gray-400 text-sm">{role.package} LPA · {role.location}</p>
          <p className="text-sm mt-2">{role.description}</p>
        </GlassCard>
      ))}

      {currentDrive.status === 'open' && (
        <NeonButton onClick={handleApply} className="w-full">Apply to this Drive</NeonButton>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDriveStore } from '../../stores/driveStore';
import { useApplicationStore } from '../../stores/applicationStore';
import { useAuthStore } from '../../stores/authStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ChainTxLink } from '../../components/ui/ChainTxLink';
import toast from 'react-hot-toast';

function isProfileComplete(user) {
  const p = user?.profile || {};
  return !!(p.prnNumber?.toString().trim() && p.branch?.toString().trim() && p.year && p.phone?.toString().trim());
}

export default function DriveDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentDrive, fetchDrive } = useDriveStore();
  const { apply } = useApplicationStore();
  const { user } = useAuthStore();
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => { fetchDrive(id); }, [id]);

  if (!currentDrive) return <div className="text-gray-400">Loading...</div>;

  const companyName = currentDrive.companyId?.companyProfile?.companyName || currentDrive.companyId?.name || currentDrive.company?.name;

  const handleApply = async () => {
    if (!isProfileComplete(user)) {
      toast.error('Please complete your profile before applying');
      navigate('/student/profile');
      return;
    }
    setIsApplying(true);
    try {
      await apply(id, additionalNotes);
      toast.success('Applied successfully!');
      setAdditionalNotes('');
    } catch {} finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{currentDrive.title}</h1>
          <p className="text-gray-400">{companyName}</p>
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
            {currentDrive.salaryRange?.min != null && (
              <div className="flex justify-between"><span className="text-gray-400">Salary Range</span><span>{currentDrive.salaryRange.min} - {currentDrive.salaryRange.max} LPA</span></div>
            )}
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

      {currentDrive.skillsRequired?.length > 0 && (
        <GlassCard className="p-6">
          <h2 className="font-semibold mb-3">Required Skills</h2>
          <div className="flex flex-wrap gap-2">
            {currentDrive.skillsRequired.map((skill, i) => (
              <span key={i} className="bg-indigo-50 text-indigo-700 text-xs font-medium px-3 py-1 rounded-full">{skill}</span>
            ))}
          </div>
        </GlassCard>
      )}

      {currentDrive.roles?.map((role, i) => (
        <GlassCard key={role.title || i} className="p-6">
          <h3 className="font-medium">{role.title}</h3>
          <p className="text-gray-400 text-sm">{role.package} LPA · {role.location}</p>
          <p className="text-sm mt-2">{role.description}</p>
        </GlassCard>
      ))}

      {currentDrive.status === 'open' && (
        <GlassCard className="p-6 space-y-4">
          <h2 className="font-semibold">Apply to this Drive</h2>
          <div>
            <label className="text-xs text-gray-400">Additional Notes (optional)</label>
            <textarea
              rows={3}
              value={additionalNotes}
              onChange={e => setAdditionalNotes(e.target.value)}
              placeholder="Add any relevant information for your application..."
              className="w-full bg-gray-100 border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 resize-none"
            />
          </div>
          <NeonButton onClick={handleApply} disabled={isApplying} className="w-full">
            {isApplying ? 'Applying...' : 'Submit Application'}
          </NeonButton>
        </GlassCard>
      )}
    </div>
  );
}

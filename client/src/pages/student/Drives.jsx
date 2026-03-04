import { useEffect, useState } from 'react';
import { useDriveStore } from '../../stores/driveStore';
import { useApplicationStore } from '../../stores/applicationStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { NeonButton } from '../../components/ui/NeonButton';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudentDrives() {
  const { drives, fetchDrives } = useDriveStore();
  const { apply } = useApplicationStore();
  const [search, setSearch] = useState('');
  const [applying, setApplying] = useState(null);

  useEffect(() => { fetchDrives(); }, []);

  const filtered = drives.filter(d =>
    d.title.toLowerCase().includes(search.toLowerCase()) ||
    d.company?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleApply = async (driveId) => {
    setApplying(driveId);
    try {
      await apply(driveId);
      toast.success('Application submitted!');
    } catch (err) {
      // toast already shown by interceptor
    } finally {
      setApplying(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Available Drives</h1>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search drives..."
            className="bg-white border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {filtered.map(drive => (
          <GlassCard key={drive._id} className="p-6 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-gray-900">{drive.title}</h3>
                <p className="text-sm text-gray-400">{drive.company?.name}</p>
              </div>
              <StatusBadge status={drive.status} />
            </div>
            <div className="text-xs text-gray-400 space-y-1">
              <div>CGPA: {drive.eligibility?.minCgpa || 0}+ | Backlogs: ≤{drive.eligibility?.maxBacklogs ?? 99}</div>
              {drive.eligibility?.allowedBranches?.length > 0 && (
                <div>Branches: {drive.eligibility.allowedBranches.join(', ')}</div>
              )}
            </div>
            <div className="flex gap-2 mt-auto">
              <Link to={`/student/drives/${drive._id}`} className="flex-1">
                <NeonButton variant="secondary" className="w-full text-sm">Details</NeonButton>
              </Link>
              {drive.status === 'open' && (
                <NeonButton className="flex-1 text-sm" disabled={applying === drive._id}
                  onClick={() => handleApply(drive._id)}>
                  {applying === drive._id ? 'Applying...' : 'Apply'}
                </NeonButton>
              )}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

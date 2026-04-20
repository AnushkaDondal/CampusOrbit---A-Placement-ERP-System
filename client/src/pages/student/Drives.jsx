import { useEffect, useState } from 'react';
import { useDriveStore } from '../../stores/driveStore';
import { useApplicationStore } from '../../stores/applicationStore';
import { useAuthStore } from '../../stores/authStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { NeonButton } from '../../components/ui/NeonButton';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

const BRANCHES = ['CS', 'IT', 'ENTC', 'MECH', 'CIVIL', 'EE'];
const STATUSES = ['open', 'in-progress', 'completed'];

function isProfileComplete(user) {
  const p = user?.profile || {};
  return !!(p.prnNumber?.toString().trim() && p.branch?.toString().trim() && p.year && p.phone?.toString().trim());
}

export default function StudentDrives() {
  const { drives, fetchDrives } = useDriveStore();
  const { apply } = useApplicationStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [applying, setApplying] = useState(null);

  useEffect(() => { fetchDrives(); }, []);

  const getCompanyName = (drive) =>
    drive.companyId?.companyProfile?.companyName || drive.companyId?.name || drive.company?.name || '';

  const filtered = drives.filter(d => {
    const companyName = getCompanyName(d);
    // Text search
    if (search) {
      const q = search.toLowerCase();
      if (!d.title.toLowerCase().includes(q) && !companyName.toLowerCase().includes(q)) return false;
    }
    // Branch filter
    if (branchFilter && !d.eligibility?.allowedBranches?.includes(branchFilter)) return false;
    // Status filter
    if (statusFilter && d.status !== statusFilter) return false;
    // Skill filter
    if (skillFilter) {
      const q = skillFilter.toLowerCase();
      const hasSkill = d.skillsRequired?.some(s => s.toLowerCase().includes(q));
      if (!hasSkill) return false;
    }
    return true;
  });

  const handleApply = async (driveId) => {
    if (!isProfileComplete(user)) {
      toast.error('Please complete your profile before applying');
      navigate('/student/profile');
      return;
    }
    const additionalNotes = window.prompt('Any additional notes for your application? (optional)') || '';
    setApplying(driveId);
    try {
      await apply(driveId, additionalNotes);
      toast.success('Application submitted!');
    } catch (err) {
      // toast already shown by interceptor
    } finally {
      setApplying(null);
    }
  };

  const selectClass = 'bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 min-w-[130px]';
  const inputClass = 'bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Available Drives</h1>
      </div>

      {/* Filter Bar */}
      <GlassCard className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-600">Filters</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title or company..."
              className={`${inputClass} w-full pl-9`} />
          </div>
          <select value={branchFilter} onChange={e => setBranchFilter(e.target.value)} className={selectClass}>
            <option value="">All Branches</option>
            {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={selectClass}>
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          <input value={skillFilter} onChange={e => setSkillFilter(e.target.value)} placeholder="Filter by skill..."
            className={`${inputClass} min-w-[150px]`} />
        </div>
      </GlassCard>

      <div className="grid grid-cols-2 gap-4">
        {filtered.map(drive => (
          <GlassCard key={drive._id} className="p-6 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-gray-900">{drive.title}</h3>
                <p className="text-sm text-gray-400">{getCompanyName(drive)}</p>
              </div>
              <StatusBadge status={drive.status} />
            </div>
            <div className="text-xs text-gray-400 space-y-1">
              <div>CGPA: {drive.eligibility?.minCgpa || 0}+ | Backlogs: &le;{drive.eligibility?.maxBacklogs ?? 99}{drive.salaryRange?.min != null ? ` | ${drive.salaryRange.min}-${drive.salaryRange.max} LPA` : ''}</div>
              {drive.eligibility?.allowedBranches?.length > 0 && (
                <div>Branches: {drive.eligibility.allowedBranches.join(', ')}</div>
              )}
              {drive.skillsRequired?.length > 0 && (
                <div>Skills: {drive.skillsRequired.join(', ')}</div>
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
        {filtered.length === 0 && (
          <div className="col-span-2 text-center py-12 text-gray-400">
            No drives match your filters.
          </div>
        )}
      </div>
    </div>
  );
}

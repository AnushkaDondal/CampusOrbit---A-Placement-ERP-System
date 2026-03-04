import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useApplicationStore } from '../../stores/applicationStore';
import { useAiStore } from '../../stores/aiStore';
import { DataTable } from '../../components/ui/DataTable';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Brain } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Shortlisting() {
  const { id: driveId } = useParams();
  const { allApps, fetchDriveApplications, shortlist } = useApplicationStore();
  const { runFilter, currentShortlist, isFiltering } = useAiStore();
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    if (driveId) fetchDriveApplications(driveId);
  }, [driveId]);

  const toggle = (appId) => setSelected(prev =>
    prev.includes(appId) ? prev.filter(x => x !== appId) : [...prev, appId]
  );

  const bulkShortlist = async () => {
    try {
      await Promise.all(selected.map(id => shortlist(id)));
      toast.success(`${selected.length} students shortlisted`);
      setSelected([]);
      if (driveId) fetchDriveApplications(driveId);
    } catch {}
  };

  const columns = [
    { id: 'select', header: '', cell: ({ row }) => (
      <input type="checkbox" checked={selected.includes(row.original._id)} onChange={() => toggle(row.original._id)} className="accent-accent" />
    ), enableSorting: false },
    { id: 'name', header: 'Name', accessorFn: r => r.studentId?.name },
    { id: 'branch', header: 'Branch', accessorFn: r => r.studentId?.profile?.branch || '—' },
    { id: 'cgpa', header: 'CGPA', accessorFn: r => {
      const yw = r.studentId?.profile?.yearWiseCgpa;
      if (!yw) return '—';
      const vals = Object.values(yw).filter(v => v > 0);
      return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : '—';
    }},
    { header: 'AI Score', accessorKey: 'aiScore', cell: ({ getValue }) => {
      const score = getValue();
      return score != null ? <span className="font-medium text-indigo-600">{score}</span> : <span className="text-gray-400">--</span>;
    }},
    { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
  ];

  const eligible = allApps.filter(a => ['applied', 'eligible'].includes(a.status));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Shortlisting</h1>
        <div className="flex gap-3">
          <NeonButton
            variant="secondary"
            onClick={() => runFilter(driveId).then(() => { toast.success('AI ranking complete!'); fetchDriveApplications(driveId); }).catch(e => toast.error(e.message))}
            disabled={isFiltering}
          >
            <Brain className="w-4 h-4 mr-2" />
            {isFiltering ? 'Analyzing...' : 'AI Rank Candidates'}
          </NeonButton>
          <NeonButton onClick={bulkShortlist} disabled={selected.length === 0}>
            Shortlist Selected ({selected.length})
          </NeonButton>
        </div>
      </div>

      {currentShortlist && (
        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <Brain className="w-5 h-5 text-indigo-600" />
            <div>
              <p className="text-sm font-medium text-gray-900">AI Shortlist Summary</p>
              <p className="text-sm text-gray-500">
                {currentShortlist.candidates?.length || 0} candidates ranked
                {currentShortlist.summary ? ` — ${currentShortlist.summary}` : ''}
              </p>
            </div>
          </div>
        </GlassCard>
      )}

      <DataTable columns={columns} data={eligible} />
    </div>
  );
}

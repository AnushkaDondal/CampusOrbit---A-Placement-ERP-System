import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useApplicationStore } from '../../stores/applicationStore';
import { DataTable } from '../../components/ui/DataTable';
import { NeonButton } from '../../components/ui/NeonButton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import toast from 'react-hot-toast';

export default function Shortlisting() {
  const { id: driveId } = useParams();
  const { allApps, fetchDriveApplications, shortlist } = useApplicationStore();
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
    { header: '', cell: ({ row }) => (
      <input type="checkbox" checked={selected.includes(row.original._id)} onChange={() => toggle(row.original._id)} className="accent-accent" />
    ), enableSorting: false },
    { header: 'Name', accessorFn: r => r.studentId?.name },
    { header: 'Branch', accessorFn: r => r.studentId?.profile?.branch || '—' },
    { header: 'CGPA', accessorFn: r => r.studentId?.profile?.cgpa || '—' },
    { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
  ];

  const eligible = allApps.filter(a => ['applied', 'eligible'].includes(a.status));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Shortlisting</h1>
        <NeonButton onClick={bulkShortlist} disabled={selected.length === 0}>
          Shortlist Selected ({selected.length})
        </NeonButton>
      </div>
      <DataTable columns={columns} data={eligible} />
    </div>
  );
}

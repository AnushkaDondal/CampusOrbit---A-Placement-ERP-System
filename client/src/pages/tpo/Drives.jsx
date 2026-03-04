import { useEffect } from 'react';
import { useDriveStore } from '../../stores/driveStore';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { NeonButton } from '../../components/ui/NeonButton';
import { Link } from 'react-router-dom';

const columns = [
  { header: 'Title', accessorKey: 'title', cell: ({ row }) => <Link to={`/tpo/drives/${row.original._id}`} className="text-accent hover:underline">{row.original.title}</Link> },
  { header: 'Company', accessorFn: r => r.companyId?.companyProfile?.companyName || r.companyId?.name || r.company?.name || '—' },
  { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
  { header: 'Roles', accessorFn: r => r.roles?.length || 0 },
];

export default function TPODrives() {
  const { drives, fetchDrives } = useDriveStore();

  useEffect(() => { fetchDrives(); }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Drives</h1>
        <Link to="/tpo/drives/create"><NeonButton>Create Drive</NeonButton></Link>
      </div>
      <DataTable columns={columns} data={drives} />
    </div>
  );
}

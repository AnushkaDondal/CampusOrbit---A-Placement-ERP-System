import { useEffect, useState } from 'react';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const columns = [
  { header: 'Title', accessorKey: 'title', cell: ({ row }) => <Link to={`/tpo/disputes/${row.original._id}`} className="text-accent hover:underline">{row.original.title}</Link> },
  { header: 'Student', accessorFn: r => r.studentId?.name },
  { header: 'Drive', accessorFn: r => r.driveId?.title || '—' },
  { header: 'Company', accessorFn: r => r.driveId?.companyId?.companyProfile?.companyName || r.driveId?.companyId?.name || '—' },
  { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
  { header: 'Votes', accessorFn: r => r.votes?.length || 0 },
];

export default function Disputes() {
  const [disputes, setDisputes] = useState([]);
  useEffect(() => { api.get('/disputes').then(r => setDisputes(r.data.data || [])); }, []);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Disputes</h1>
      <DataTable columns={columns} data={disputes} />
    </div>
  );
}

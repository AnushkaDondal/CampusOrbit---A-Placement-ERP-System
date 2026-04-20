import { useEffect, useState } from 'react';
import { useDriveStore } from '../../stores/driveStore';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { NeonButton } from '../../components/ui/NeonButton';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

const columns = [
  { header: 'Title', accessorKey: 'title', cell: ({ row }) => <Link to={`/tpo/drives/${row.original._id}`} className="text-indigo-600 hover:underline font-medium">{row.original.title}</Link> },
  { header: 'Company', accessorFn: r => r.companyId?.companyProfile?.companyName || r.companyId?.name || r.company?.name || '—' },
  { header: 'Salary', accessorFn: r => r.salaryRange?.min != null ? `${r.salaryRange.min}-${r.salaryRange.max} LPA` : '—' },
  { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
];

export default function TPODrives() {
  const { drives, fetchDrives } = useDriveStore();
  const [search, setSearch] = useState('');

  useEffect(() => { fetchDrives(); }, []);

  const filtered = drives.filter(d => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const company = (d.companyId?.companyProfile?.companyName || d.companyId?.name || d.company?.name || '').toLowerCase();
    const title = (d.title || '').toLowerCase();
    return company.includes(q) || title.includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Drives</h1>
        <Link to="/tpo/drives/create"><NeonButton>Create Drive</NeonButton></Link>
      </div>
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by company or drive title..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 bg-gray-100 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>
      <DataTable columns={columns} data={filtered} />
    </div>
  );
}

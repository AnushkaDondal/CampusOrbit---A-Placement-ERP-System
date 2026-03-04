import { useEffect, useState } from 'react';
import { DataTable } from '../../components/ui/DataTable';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const columns = [
  { header: 'Name', accessorKey: 'name', cell: ({ row }) => <Link to={`/tpo/students/${row.original._id}`} className="text-accent hover:underline">{row.original.name}</Link> },
  { header: 'Email', accessorKey: 'email' },
  { header: 'Branch', accessorFn: r => r.profile?.branch || '—' },
  { header: 'Year', accessorFn: r => r.profile?.year || '—' },
  { header: 'CGPA', accessorFn: r => {
    const yw = r.profile?.yearWiseCgpa;
    if (!yw) return '—';
    const vals = Object.values(yw).filter(v => v > 0);
    return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : '—';
  }},
  { header: 'Backlogs', accessorFn: r => r.profile?.backlogs ?? '—' },
];

export default function Students() {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    api.get('/students', { params: { limit: 100 } }).then(r => setStudents(r.data.data));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Students</h1>
      <DataTable columns={columns} data={students} />
    </div>
  );
}

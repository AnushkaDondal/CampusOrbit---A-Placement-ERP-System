import { useEffect, useState } from 'react';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function UserManagement() {
  const [users, setUsers] = useState([]);

  const load = () => {
    api.get('/admin/users').then(r => setUsers(r.data.data || []));
  };

  useEffect(() => { load(); }, []);

  const toggle = async (id) => {
    try {
      await api.put(`/admin/users/${id}/toggle`);
      toast.success('User status updated');
      load();
    } catch {}
  };

  const columns = [
    { header: 'Name', accessorKey: 'name' },
    { header: 'Email', accessorKey: 'email' },
    { header: 'Role', accessorKey: 'role', cell: ({ getValue }) => <span className="capitalize">{getValue()}</span> },
    {
      header: 'Status',
      accessorFn: r => r.isActive !== false ? 'active' : 'inactive',
      cell: ({ getValue }) => <StatusBadge status={getValue()} />
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <button
          onClick={() => toggle(row.original._id)}
          className="text-xs text-indigo-600 hover:underline"
        >
          {row.original.isActive !== false ? 'Deactivate' : 'Activate'}
        </button>
      )
    },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">User Management</h1>
      <DataTable columns={columns} data={users} />
    </div>
  );
}

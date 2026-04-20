import { useEffect, useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { AlertTriangle, Search } from 'lucide-react';

export default function UserManagement() {
  const { user: currentUser, getMe } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');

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

  const createWallet = async (id) => {
    try {
      const { data } = await api.post(`/admin/users/${id}/create-wallet`);
      toast.success(`Wallet created: ${data.data.walletAddress}`);
      load();
      if (id === currentUser._id || id === 'me') getMe();
    } catch {}
  };

  const filtered = users.filter(u => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q) || (u.role || '').toLowerCase().includes(q);
  });

  const columns = [
    { header: 'Name', accessorKey: 'name' },
    { header: 'Email', accessorKey: 'email' },
    { header: 'Role', accessorKey: 'role', cell: ({ getValue }) => <span className="capitalize">{getValue()}</span> },
    {
      header: 'Wallet',
      accessorFn: r => r.walletAddress ? 'yes' : 'missing',
      cell: ({ row }) => row.original.walletAddress
        ? <span className="text-xs text-green-600 font-mono">{row.original.walletAddress.slice(0, 10)}...</span>
        : <span className="text-xs text-red-500">Missing</span>
    },
    {
      header: 'Status',
      accessorFn: r => r.isActive !== false ? 'active' : 'inactive',
      cell: ({ getValue }) => <StatusBadge status={getValue()} />
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggle(row.original._id)}
            className="text-xs text-indigo-600 hover:underline"
          >
            {row.original.isActive !== false ? 'Deactivate' : 'Activate'}
          </button>
          {!row.original.walletAddress && (
            <button
              onClick={() => createWallet(row.original._id)}
              className="text-xs text-amber-600 hover:underline"
            >
              Create Wallet
            </button>
          )}
        </div>
      )
    },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">User Management</h1>

      {!currentUser?.walletAddress && (
        <GlassCard className="p-4 border-amber-200 bg-amber-50">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="flex-1">
              <div className="font-medium text-amber-800 text-sm">Your admin wallet is missing</div>
              <p className="text-xs text-amber-700 mt-0.5">NFT creation, governance setup, and anchoring all require a wallet. Create one now.</p>
            </div>
            <NeonButton onClick={() => createWallet('me')} className="text-xs shrink-0">
              Create My Wallet
            </NeonButton>
          </div>
        </GlassCard>
      )}

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name, email, or role..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 bg-gray-100 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}

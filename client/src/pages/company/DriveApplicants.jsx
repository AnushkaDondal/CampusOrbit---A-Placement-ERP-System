import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useCompanyStore } from '../../stores/companyStore';
import { useAiStore } from '../../stores/aiStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DataTable } from '../../components/ui/DataTable';
import { Brain, Download } from 'lucide-react';
import { exportCSV } from '../../utils/exportCsv';
import toast from 'react-hot-toast';

export default function DriveApplicants() {
  const { id } = useParams();
  const { applicants, fetchApplicants, isLoading } = useCompanyStore();
  const { runFilter, currentShortlist, isFiltering } = useAiStore();
  const [search, setSearch] = useState('');

  useEffect(() => { fetchApplicants(id); }, [id]);

  const handleAiFilter = async () => {
    try {
      await runFilter(id);
      toast.success('AI filtering complete!');
      fetchApplicants(id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI filtering failed');
    }
  };

  const filteredApps = applicants.filter(a => {
    const name = a.studentId?.name?.toLowerCase() || '';
    const branch = a.studentId?.profile?.branch?.toLowerCase() || '';
    return name.includes(search.toLowerCase()) || branch.includes(search.toLowerCase());
  });

  const columns = [
    { id: 'name', header: 'Name', accessorFn: r => r.studentId?.name },
    { id: 'branch', header: 'Branch', accessorFn: r => r.studentId?.profile?.branch || '-' },
    { id: 'skills', header: 'Skills', accessorFn: r => r.studentId?.profile?.skills?.join(', ') || '-' },
    { header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
    { id: 'aiScore', header: 'AI Score', accessorFn: r => r.aiScore != null ? `${r.aiScore}%` : '-' },
    { id: 'aiReasoning', header: 'AI Reasoning', accessorFn: r => r.aiReasoning || '-' },
    {
      id: 'resume',
      header: 'Resume',
      cell: ({ row }) => {
        const cid = row.original.studentId?.profile?.resumeCID;
        return cid ? (
          <a href={`https://ipfs.io/ipfs/${cid}`} target="_blank" rel="noopener noreferrer"
            className="text-xs text-indigo-600 hover:underline">
            View ↗
          </a>
        ) : <span className="text-xs text-gray-400">—</span>;
      }
    },
  ];

  const handleExport = () => {
    exportCSV(filteredApps, [
      { header: 'Name', accessorFn: r => r.studentId?.name },
      { header: 'Email', accessorFn: r => r.studentId?.email },
      { header: 'Branch', accessorFn: r => r.studentId?.profile?.branch },
      { header: 'Skills', accessorFn: r => r.studentId?.profile?.skills?.join(', ') },
      { header: 'Status', accessorFn: r => r.status },
      { header: 'AI Score', accessorFn: r => r.aiScore },
    ], `applicants-${id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Applicants</h1>
        <div className="flex gap-3">
          <NeonButton onClick={handleAiFilter} disabled={isFiltering}>
            <Brain className="w-4 h-4 mr-2" />
            {isFiltering ? 'Analyzing...' : 'AI Filter'}
          </NeonButton>
          <button onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm transition-colors">
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      <input
        type="text" placeholder="Search by name or branch..."
        value={search} onChange={e => setSearch(e.target.value)}
        className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      />

      {currentShortlist && (
        <GlassCard className="p-4 border-indigo-200 bg-indigo-50/50">
          <h3 className="font-semibold text-indigo-900 mb-3">AI Shortlist Results</h3>
          <div className="space-y-2">
            {currentShortlist.candidates?.slice(0, 10).map((c, i) => (
              <div key={i} className="flex items-center justify-between bg-white p-3 rounded-lg border border-indigo-100">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-100 w-6 h-6 rounded-full flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div>
                    <span className="font-medium text-gray-900">{c.studentId?.name || c.studentId}</span>
                    <span className="text-sm text-indigo-600 font-semibold ml-3">{c.score}% match</span>
                  </div>
                </div>
                <div className="text-sm text-gray-500 max-w-sm truncate">{c.reasoning}</div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {isLoading ? (
        <div className="text-gray-500">Loading applicants...</div>
      ) : (
        <DataTable columns={columns} data={filteredApps} />
      )}
    </div>
  );
}

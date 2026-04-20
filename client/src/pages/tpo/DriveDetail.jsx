import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDriveStore } from '../../stores/driveStore';
import { useApplicationStore } from '../../stores/applicationStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DataTable } from '../../components/ui/DataTable';
import { ChainTxLink } from '../../components/ui/ChainTxLink';
import { IntegrityBadge } from '../../components/ui/IntegrityBadge';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const TABS = ['Overview', 'Applications', 'Rounds', 'Integrity', 'Audit'];

const appColumns = (onShortlist, onOpenSelect, onReject) => [
  { id: 'name', header: 'Name', accessorFn: r => r.studentId?.name },
  { id: 'branch', header: 'Branch', accessorFn: r => r.studentId?.profile?.branch || '—' },
  { id: 'cgpa', header: 'CGPA', accessorFn: r => {
    const yw = r.studentId?.profile?.yearWiseCgpa;
    if (!yw) return '—';
    const vals = Object.values(yw).filter(v => v > 0);
    return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : '—';
  }},
  { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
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
  {
    header: 'Actions', cell: ({ row }) => (
      <div className="flex gap-2">
        <button onClick={() => onShortlist(row.original._id)} className="text-xs text-accent hover:underline">Shortlist</button>
        <button onClick={() => onOpenSelect(row.original._id)} className="text-xs text-verified hover:underline">Select</button>
        <button onClick={() => onReject(row.original._id)} className="text-xs text-tampered hover:underline">Reject</button>
      </div>
    )
  },
];

export default function TPODriveDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentDrive, fetchDrive, closeDrive, updateDrive, deleteDrive } = useDriveStore();
  const { allApps, fetchDriveApplications, shortlist, select, reject } = useApplicationStore();
  const [tab, setTab] = useState('Overview');
  const [selectModal, setSelectModal] = useState({ open: false, appId: null, role: '', package: '' });
  const [editModal, setEditModal] = useState({ open: false, title: '', description: '' });
  const [auditLogs, setAuditLogs] = useState([]);

  useEffect(() => {
    fetchDrive(id);
    fetchDriveApplications(id);
  }, [id]);

  useEffect(() => {
    if (tab === 'Audit') {
      const appIds = new Set(allApps.map(a => a._id));
      api.get('/integrity/audit-log?limit=100').then(({ data }) => {
        const driveAudits = (data.data || []).filter(l => l.entityId === id || appIds.has(l.entityId));
        setAuditLogs(driveAudits);
      }).catch(() => {});
    }
  }, [tab, id]);

  const handleClose = async () => {
    try { await closeDrive(id); toast.success('Drive closed and anchored on-chain!'); fetchDrive(id); }
    catch {}
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this draft drive?')) return;
    try {
      await deleteDrive(id);
      toast.success('Drive deleted');
      navigate('/tpo/drives');
    } catch {}
  };

  const openEditModal = () => {
    setEditModal({ open: true, title: currentDrive.title, description: currentDrive.description || '' });
  };

  const saveEdit = async () => {
    try {
      await updateDrive(id, { title: editModal.title, description: editModal.description });
      toast.success('Drive updated');
      setEditModal({ open: false, title: '', description: '' });
      fetchDrive(id);
    } catch {}
  };

  const handleShortlist = async (appId) => { try { await shortlist(appId); fetchDriveApplications(id); } catch {} };
  const handleReject = async (appId) => { try { await reject(appId); fetchDriveApplications(id); } catch {} };

  const openSelectModal = (appId) => setSelectModal({ open: true, appId, role: '', package: '' });

  const confirmSelect = async () => {
    if (!selectModal.role || !selectModal.package) return;
    try {
      await select(selectModal.appId, { role: selectModal.role, package: selectModal.package });
      setSelectModal({ open: false, appId: null, role: '', package: '' });
      fetchDriveApplications(id);
      toast.success('Student selected successfully');
    } catch {}
  };

  if (!currentDrive) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{currentDrive.title}</h1>
          <p className="text-gray-400">{currentDrive.companyId?.companyProfile?.companyName || currentDrive.companyId?.name || currentDrive.company?.name || ''}</p>
        </div>
        <div className="flex gap-3">
          <StatusBadge status={currentDrive.status} />
          {currentDrive.status === 'draft' && (
            <>
              <NeonButton variant="secondary" onClick={openEditModal}>Edit</NeonButton>
              <button onClick={handleDelete} className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition-colors">Delete</button>
              <NeonButton onClick={() => api.post(`/drives/${id}/publish`).then(() => { toast.success('Drive published!'); fetchDrive(id); })}>Publish</NeonButton>
            </>
          )}
          {currentDrive.status === 'open' && <NeonButton variant="secondary" onClick={handleClose}>Close & Anchor Drive</NeonButton>}
        </div>
      </div>

      <div className="flex gap-1 border-b border-gray-200">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={clsx('px-4 py-2 text-sm transition-colors', tab === t ? 'text-accent border-b-2 border-accent' : 'text-gray-400 hover:text-gray-900')}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Overview' && (
        <div className="grid grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <h3 className="font-semibold mb-3">Eligibility</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-400">Min CGPA</span><span>{currentDrive.eligibility?.minCgpa}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Max Backlogs</span><span>{currentDrive.eligibility?.maxBacklogs}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Branches</span><span>{currentDrive.eligibility?.allowedBranches?.join(', ') || 'All'}</span></div>
              {currentDrive.salaryRange?.min != null && <div className="flex justify-between"><span className="text-gray-400">Salary Range</span><span>{currentDrive.salaryRange.min} - {currentDrive.salaryRange.max} LPA</span></div>}
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <h3 className="font-semibold mb-3">Stats</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-400">Total Applications</span><span>{allApps.length}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Shortlisted</span><span>{allApps.filter(a => a.status === 'shortlisted').length}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Selected</span><span>{allApps.filter(a => a.status === 'selected').length}</span></div>
            </div>
          </GlassCard>
        </div>
      )}

      {tab === 'Applications' && (
        <div className="space-y-3">
          <div className="flex gap-3">
            <NeonButton variant="secondary" onClick={() => navigate(`/tpo/drives/${id}/shortlist`)}>Manage Shortlisting</NeonButton>
            <NeonButton variant="secondary" onClick={() => navigate(`/tpo/drives/${id}/rounds`)}>Manage Rounds</NeonButton>
            <NeonButton variant="secondary" onClick={() => navigate(`/tpo/drives/${id}/selection`)}>Final Selection</NeonButton>
            <NeonButton
              variant="secondary"
              onClick={async () => {
                try {
                  toast.loading('Running AI filter...', { id: 'ai-filter' });
                  await api.post(`/ai/filter/${id}`);
                  toast.success('AI filtering complete! Scores updated.', { id: 'ai-filter' });
                  fetchDriveApplications(id);
                } catch { toast.dismiss('ai-filter'); }
              }}
            >
              AI Filter
            </NeonButton>
          </div>
          <DataTable columns={appColumns(handleShortlist, openSelectModal, handleReject)} data={allApps} />
        </div>
      )}

      {tab === 'Rounds' && (
        <GlassCard className="p-6 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold">Round Management</h3>
            <NeonButton variant="secondary" onClick={() => navigate(`/tpo/drives/${id}/rounds`)}>Open Round Manager</NeonButton>
          </div>
          {currentDrive.rounds?.length > 0 ? (
            <div className="space-y-3">
              {currentDrive.rounds.map((round, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div>
                    <span className="font-medium text-sm">{round.name}</span>
                    <span className="text-xs text-gray-400 ml-2">Round {round.sequence}</span>
                  </div>
                  <StatusBadge status={round.status} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No rounds configured for this drive.</p>
          )}
        </GlassCard>
      )}

      {tab === 'Integrity' && (
        <div className="space-y-4">
          <GlassCard className="p-6 space-y-4">
            <IntegrityBadge
              status={currentDrive.anchor?.anchorTx ? 'ANCHORED' : currentDrive.integrityHash ? 'VERIFIED' : 'PENDING'}
              hash={currentDrive.integrityHash}
            />
            {currentDrive.anchor?.anchorTx && (
              <div className="space-y-2 text-sm">
                <div><span className="text-gray-400">Merkle Root: </span><span className="font-mono text-xs">{currentDrive.anchor.merkleRoot?.slice(0, 20)}...</span></div>
                <ChainTxLink txHash={currentDrive.anchor.anchorTx} label="Anchor Transaction" />
              </div>
            )}
          </GlassCard>
          {allApps.length > 0 && (
            <GlassCard className="p-6">
              <h3 className="font-semibold text-sm mb-3">Application Hashes</h3>
              <div className="space-y-2">
                {allApps.map(a => (
                  <div key={a._id} className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">{a.studentId?.name || 'Student'}</span>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={a.status} />
                      {a.integrityHash ? (
                        <span className="font-mono text-xs text-green-600">{a.integrityHash.slice(0, 10)}...{a.integrityHash.slice(-6)}</span>
                      ) : (
                        <span className="text-xs text-gray-400">No hash</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}
        </div>
      )}

      {tab === 'Audit' && (
        <GlassCard className="p-6">
          {auditLogs.length > 0 ? (
            <div className="space-y-3">
              {auditLogs.map(log => (
                <div key={log._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <div>
                    <span className="text-sm font-medium text-gray-900">{log.action}</span>
                    <span className="text-xs text-gray-400 ml-2">by {log.userId?.name || 'System'}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-gray-500">{log.newHash?.slice(0, 12)}...</span>
                    <span className="text-xs text-gray-400">{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No audit log entries for this drive yet.</p>
          )}
        </GlassCard>
      )}

      {editModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md space-y-4">
            <h3 className="font-semibold text-lg">Edit Drive</h3>
            <div>
              <label className="text-sm text-gray-500">Title</label>
              <input value={editModal.title} onChange={e => setEditModal(p => ({ ...p, title: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 mt-1 text-sm" />
            </div>
            <div>
              <label className="text-sm text-gray-500">Description</label>
              <textarea value={editModal.description} onChange={e => setEditModal(p => ({ ...p, description: e.target.value }))}
                rows={4} className="w-full border border-gray-200 rounded-xl px-3 py-2 mt-1 text-sm resize-none" />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setEditModal({ open: false, title: '', description: '' })}
                className="text-sm text-gray-500 hover:text-gray-700">Cancel</button>
              <NeonButton onClick={saveEdit}>Save Changes</NeonButton>
            </div>
          </div>
        </div>
      )}

      {selectModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm space-y-4">
            <h3 className="font-semibold text-lg">Confirm Selection</h3>
            <div>
              <label className="text-sm text-gray-500">Role / Designation</label>
              <input
                value={selectModal.role}
                onChange={e => setSelectModal(p => ({ ...p, role: e.target.value }))}
                placeholder="e.g. Software Engineer"
                className="w-full border border-gray-200 rounded-xl px-3 py-2 mt-1 text-sm"
              />
            </div>
            <div>
              <label className="text-sm text-gray-500">Package (LPA)</label>
              <input
                value={selectModal.package}
                onChange={e => setSelectModal(p => ({ ...p, package: e.target.value }))}
                placeholder="e.g. 6.5"
                className="w-full border border-gray-200 rounded-xl px-3 py-2 mt-1 text-sm"
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setSelectModal({ open: false, appId: null, role: '', package: '' })}
                className="text-sm text-gray-500 hover:text-gray-700">Cancel</button>
              <NeonButton onClick={confirmSelect}>Confirm Select</NeonButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

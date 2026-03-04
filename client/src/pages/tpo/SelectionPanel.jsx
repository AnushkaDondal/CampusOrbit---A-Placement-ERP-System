import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useApplicationStore } from '../../stores/applicationStore';
import { DataTable } from '../../components/ui/DataTable';
import { NeonButton } from '../../components/ui/NeonButton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function SelectionPanel() {
  const { id: driveId } = useParams();
  const { allApps, fetchDriveApplications } = useApplicationStore();

  useEffect(() => {
    if (driveId) fetchDriveApplications(driveId);
  }, [driveId]);

  const mintAll = async () => {
    try {
      await api.post(`/credentials/mint-batch/${driveId}`);
      toast.success('NFT credentials minted for all selected students');
    } catch {}
  };

  const selected = allApps.filter(a => a.status === 'selected');

  const columns = [
    { id: 'name', header: 'Name', accessorFn: r => r.studentId?.name },
    { id: 'branch', header: 'Branch', accessorFn: r => r.studentId?.profile?.branch || '—' },
    { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { id: 'nftToken', header: 'NFT Token', accessorFn: r => r.offer?.nftTokenId ? `#${r.offer.nftTokenId}` : 'Not minted' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Selection Panel</h1>
        <NeonButton onClick={mintAll} disabled={selected.length === 0}>
          Mint NFTs for All ({selected.length})
        </NeonButton>
      </div>
      <DataTable columns={columns} data={selected} />
    </div>
  );
}

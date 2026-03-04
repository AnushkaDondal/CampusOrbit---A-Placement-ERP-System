import { useEffect, useState } from 'react';
import { useIntegrityStore } from '../../stores/integrityStore';
import { useDriveStore } from '../../stores/driveStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import { ChainTxLink } from '../../components/ui/ChainTxLink';
import { HashDisplay } from '../../components/ui/HashDisplay';
import { formatDistanceToNow, isValid } from 'date-fns';
import toast from 'react-hot-toast';

export default function IntegrityDashboard() {
  const { anchors, fetchAnchors, anchorDrive } = useIntegrityStore();
  const { drives, fetchDrives } = useDriveStore();
  const [selectedDrive, setSelectedDrive] = useState('');
  const [anchoring, setAnchoring] = useState(false);

  useEffect(() => {
    fetchAnchors();
    fetchDrives();
  }, []);

  const handleAnchor = async () => {
    if (!selectedDrive) return;
    setAnchoring(true);
    try {
      await anchorDrive(selectedDrive);
      toast.success('Drive anchored on-chain successfully!');
      fetchAnchors();
      setSelectedDrive('');
    } catch {
      toast.error('Anchor failed — check that the drive has integrity hashes');
    } finally {
      setAnchoring(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Integrity Dashboard</h1>

      <GlassCard className="p-6 space-y-4">
        <h2 className="font-semibold">Manual Anchor</h2>
        <p className="text-xs text-gray-400">
          Anchor a drive's Merkle tree on-chain. This creates tamper-evident proof of all records.
        </p>
        <div className="flex gap-3">
          <select
            value={selectedDrive}
            onChange={e => setSelectedDrive(e.target.value)}
            className="flex-1 bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 text-sm"
          >
            <option value="">Select a drive to anchor...</option>
            {drives.filter(d => d.status !== 'draft').map(d => (
              <option key={d._id} value={d._id}>{d.title} ({d.status})</option>
            ))}
          </select>
          <NeonButton onClick={handleAnchor} disabled={!selectedDrive || anchoring}>
            {anchoring ? 'Anchoring...' : 'Anchor Now'}
          </NeonButton>
        </div>
      </GlassCard>

      <div className="space-y-4">
        <h2 className="font-semibold text-lg">Anchor History</h2>
        {anchors.map(anchor => (
          <GlassCard key={anchor._id} className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-medium">{anchor.driveId?.title || 'Drive'}</h3>
                <p className="text-xs text-gray-400 mt-1">
                  {(() => {
                    const d = new Date(anchor.anchoredAt);
                    return isValid(d) ? `Anchored ${formatDistanceToNow(d, { addSuffix: true })}` : 'Anchored';
                  })()}
                </p>
              </div>
              <ChainTxLink txHash={anchor.anchorTx} />
            </div>
            <div className="mt-3 space-y-1">
              <HashDisplay hash={anchor.merkleRoot} label="Merkle root" />
              <div className="text-xs text-gray-400">{anchor.recordHashes?.length} records anchored</div>
            </div>
          </GlassCard>
        ))}
        {anchors.length === 0 && (
          <div className="text-gray-400 text-center py-8">No anchors yet. Use the form above or close a drive to create one.</div>
        )}
      </div>
    </div>
  );
}

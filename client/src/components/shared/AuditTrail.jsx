import { Timeline } from '../ui/Timeline';
import { GlassCard } from '../ui/GlassCard';
import { Skeleton } from '../ui/Skeleton';

export function AuditTrail({ entries, isLoading }) {
  return (
    <GlassCard className="p-6">
      <h3 className="text-sm font-semibold text-gray-600 mb-4">Integrity Chain</h3>
      {isLoading ? (
        <div className="space-y-4">{[1,2,3].map(i => <Skeleton key={i} className="h-12" />)}</div>
      ) : entries?.length ? (
        <Timeline entries={entries} />
      ) : (
        <p className="text-gray-400 text-sm">No integrity events yet</p>
      )}
    </GlassCard>
  );
}

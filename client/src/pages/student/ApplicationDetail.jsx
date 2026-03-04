import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { GlassCard } from '../../components/ui/GlassCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { VerificationWidget } from '../../components/ui/VerificationWidget';
import { AuditTrail } from '../../components/shared/AuditTrail';
import api from '../../services/api';

export default function ApplicationDetail() {
  const { id } = useParams();
  const [app, setApp] = useState(null);

  useEffect(() => {
    api.get(`/applications/${id}`).then(r => setApp(r.data.data));
  }, [id]);

  if (!app) return <div className="text-gray-400">Loading...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{app.driveId?.title}</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {app.driveId?.companyId?.companyProfile?.companyName || app.driveId?.companyId?.name || app.driveId?.company?.name || ''}
          </p>
        </div>
        <StatusBadge status={app.status} />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-4">
          <GlassCard className="p-6">
            <h2 className="font-semibold mb-4">Eligibility Snapshot</h2>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div><span className="text-gray-400">Branch</span><div>{app.eligibilitySnapshot?.branch}</div></div>
              <div><span className="text-gray-400">CGPA</span><div>{app.eligibilitySnapshot?.cgpa}</div></div>
              <div><span className="text-gray-400">Backlogs</span><div>{app.eligibilitySnapshot?.backlogs}</div></div>
            </div>
          </GlassCard>

          {app.offer?.role && (
            <GlassCard className="p-6">
              <h2 className="font-semibold mb-4">Offer</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-gray-400">Role</span><div>{app.offer.role}</div></div>
                <div><span className="text-gray-400">Package</span><div>{app.offer.package} LPA</div></div>
              </div>
            </GlassCard>
          )}

          <GlassCard className="p-6">
            <h2 className="font-semibold mb-4">Verify Integrity</h2>
            <VerificationWidget entityType="application" entityId={app._id} />
          </GlassCard>
        </div>

        <AuditTrail entries={app.integrityChain || []} />
      </div>
    </div>
  );
}

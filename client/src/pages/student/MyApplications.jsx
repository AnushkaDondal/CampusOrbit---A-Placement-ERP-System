import { useEffect } from 'react';
import { useApplicationStore } from '../../stores/applicationStore';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Link } from 'react-router-dom';

const COLUMNS = ['applied', 'eligible', 'ineligible', 'shortlisted', 'in-round', 'selected', 'rejected', 'on-hold'];

export default function MyApplications() {
  const { myApps, fetchMyApps } = useApplicationStore();

  useEffect(() => { fetchMyApps(); }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Applications</h1>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map(col => (
          <div key={col} className="flex-shrink-0 w-72">
            <div className="flex items-center gap-2 mb-3">
              <StatusBadge status={col} />
              <span className="text-xs text-gray-400">{myApps.filter(a => a.status === col).length}</span>
            </div>
            <div className="space-y-3">
              {myApps.filter(a => a.status === col).map(app => (
                <Link key={app._id} to={`/student/applications/${app._id}`}>
                  <div className="p-4 bg-white border border-gray-200 rounded-xl hover:border-accent/30 transition-colors">
                    <div className="font-medium text-sm">{app.driveId?.title || 'Drive'}</div>
                    <div className="text-xs text-gray-400 mt-1">
                      {app.driveId?.companyId?.companyProfile?.companyName || app.driveId?.companyId?.name || app.driveId?.company?.name || '—'}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCompanyStore } from '../../stores/companyStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Briefcase, Calendar } from 'lucide-react';

export default function CompanyDrives() {
  const { drives, fetchDrives, isLoading } = useCompanyStore();

  useEffect(() => { fetchDrives(); }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Your Drives</h1>

      {isLoading ? (
        <div className="text-gray-500">Loading...</div>
      ) : drives.length === 0 ? (
        <GlassCard className="p-8 text-center text-gray-500">No drives linked to your company yet.</GlassCard>
      ) : (
        <div className="space-y-3">
          {drives.map(drive => (
            <Link key={drive._id} to={`/company/drives/${drive._id}`}>
              <GlassCard className="p-5 flex items-center justify-between hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{drive.title}</div>
                    <div className="text-sm text-gray-500 flex items-center gap-3 mt-1">
                      {drive.roles?.length > 0 && <span>{drive.roles.length} role(s)</span>}
                      {drive.timeline?.driveDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(drive.timeline.driveDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <StatusBadge status={drive.status} />
              </GlassCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

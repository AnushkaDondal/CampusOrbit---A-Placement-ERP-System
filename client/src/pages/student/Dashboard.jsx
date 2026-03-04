import { useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useDriveStore } from '../../stores/driveStore';
import { useApplicationStore } from '../../stores/applicationStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { HashDisplay } from '../../components/ui/HashDisplay';
import { Link } from 'react-router-dom';
import { Briefcase, FileText, Award } from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const { drives, fetchDrives } = useDriveStore();
  const { myApps, fetchMyApps } = useApplicationStore();

  useEffect(() => {
    fetchDrives({ status: 'open' });
    fetchMyApps();
  }, []);

  const stats = [
    { label: 'Active Drives', value: drives.filter(d => d.status === 'open').length, icon: Briefcase },
    { label: 'My Applications', value: myApps.length, icon: FileText },
    { label: 'Credentials', value: myApps.filter(a => a.offer?.nftTokenId).length, icon: Award },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name}</h1>
        {user?.walletAddress && <HashDisplay hash={user.walletAddress} label="Your wallet" />}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <GlassCard key={label} className="p-6 flex items-center gap-4">
            <Icon className="w-8 h-8 text-indigo-600" />
            <div>
              <div className="text-2xl font-bold text-gray-900">{value}</div>
              <div className="text-sm text-gray-500">{label}</div>
            </div>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Open Drives</h2>
          <div className="space-y-3">
            {drives.slice(0, 5).map(drive => (
              <Link key={drive._id} to={`/student/drives/${drive._id}`} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-100 transition-colors">
                <div>
                  <div className="text-sm font-medium">{drive.title}</div>
                  <div className="text-xs text-gray-400">{drive.company?.name}</div>
                </div>
                <StatusBadge status={drive.status} />
              </Link>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h2 className="font-semibold text-gray-900 mb-4">My Applications</h2>
          <div className="space-y-3">
            {myApps.slice(0, 5).map(app => (
              <div key={app._id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
                <div className="text-sm font-medium">{app.driveId?.title || 'Drive'}</div>
                <StatusBadge status={app.status} />
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

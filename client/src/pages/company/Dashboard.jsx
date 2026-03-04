import { useEffect } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { useCompanyStore } from '../../stores/companyStore';
import { useAuthStore } from '../../stores/authStore';
import { Briefcase, Users, Brain } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#64748b'];

export default function CompanyDashboard() {
  const { user } = useAuthStore();
  const { dashboard, fetchDashboard } = useCompanyStore();

  useEffect(() => { fetchDashboard(); }, []);

  const stats = [
    { label: 'Total Jobs', value: dashboard?.totalJobs || 0, icon: Briefcase },
    { label: 'Total Applicants', value: dashboard?.totalApplicants || 0, icon: Users },
    { label: 'AI Shortlists', value: dashboard?.aiShortlisted || 0, icon: Brain },
  ];

  const stageData = (dashboard?.stageDistribution || []).map(s => ({
    name: s._id, value: s.count,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome, {user?.companyProfile?.companyName || user?.name}
        </h1>
        <p className="text-sm text-gray-500 mt-1">Company Dashboard</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <GlassCard key={label} className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
              <Icon className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{value}</div>
              <div className="text-sm text-gray-500">{label}</div>
            </div>
          </GlassCard>
        ))}
      </div>

      {stageData.length > 0 && (
        <GlassCard className="p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Application Stage Distribution</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={stageData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {stageData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </GlassCard>
      )}
    </div>
  );
}

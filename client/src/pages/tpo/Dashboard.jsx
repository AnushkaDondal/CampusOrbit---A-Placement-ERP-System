import { useEffect, useState } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import api from '../../services/api';
import { Users, Briefcase, Award, Building2, FileText } from 'lucide-react';

function AnimatedStat({ label, value, icon: Icon, suffix = '' }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = parseInt(value) || 0;
    const step = Math.ceil(end / 30);
    const timer = setInterval(() => {
      start = Math.min(start + step, end);
      setDisplay(start);
      if (start >= end) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <GlassCard className="p-6">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
          <Icon className="w-6 h-6 text-indigo-600" />
        </div>
        <div>
          <div className="text-3xl font-bold text-gray-900">{display}{suffix}</div>
          <div className="text-sm text-gray-500">{label}</div>
        </div>
      </div>
    </GlassCard>
  );
}

export default function TPODashboard() {
  const [overview, setOverview] = useState({});
  const [monthly, setMonthly] = useState([]);
  const [branchWise, setBranchWise] = useState([]);
  const [pipeline, setPipeline] = useState([]);

  useEffect(() => {
    api.get('/analytics/overview').then(r => {
      setOverview(r.data.data);
      setPipeline(r.data.data.pipeline || []);
    });
    api.get('/analytics/placement-stats').then(r => setMonthly(r.data.data.monthly || []));
    api.get('/analytics/branch-wise').then(r => setBranchWise(r.data.data));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">TPO Dashboard</h1>

      <div className="grid grid-cols-5 gap-4">
        <AnimatedStat label="Students" value={overview.totalStudents} icon={Users} />
        <AnimatedStat label="Companies" value={overview.totalCompanies} icon={Building2} />
        <AnimatedStat label="Jobs Posted" value={overview.totalJobs} icon={Briefcase} />
        <AnimatedStat label="Applications" value={overview.totalApplications} icon={FileText} />
        <AnimatedStat label="Selected" value={overview.totalPlaced} icon={Award} />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <GlassCard className="p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Monthly Placements</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthly}>
              <XAxis dataKey="_id.month" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', color: '#111827' }} />
              <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Branch-wise Placements</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={branchWise}>
              <XAxis dataKey="branch" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', color: '#111827' }} />
              <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Application Pipeline</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={pipeline}>
              <XAxis dataKey="_id" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', color: '#111827' }} />
              <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>
    </div>
  );
}

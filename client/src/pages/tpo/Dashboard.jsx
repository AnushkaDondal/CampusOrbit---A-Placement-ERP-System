import { useEffect, useState } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import api from '../../services/api';
import { Users, Briefcase, Award, Building2, FileText, Search } from 'lucide-react';

const PIE_COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#ec4899', '#14b8a6'];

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
  const [companyStats, setCompanyStats] = useState([]);
  const [companyFilter, setCompanyFilter] = useState('');

  useEffect(() => {
    api.get('/analytics/overview').then(r => {
      setOverview(r.data.data);
      setPipeline(r.data.data.pipeline || []);
    });
    api.get('/analytics/placement-stats').then(r => setMonthly(r.data.data.monthly || []));
    api.get('/analytics/branch-wise').then(r => setBranchWise(r.data.data));
    api.get('/analytics/company-wise-detailed').then(r => setCompanyStats(r.data.data || []));
  }, []);

  const filteredCompanyStats = companyStats.filter(c =>
    !companyFilter.trim() || c.company?.toLowerCase().includes(companyFilter.toLowerCase())
  );

  const pieData = filteredCompanyStats.map(c => ({ name: c.company, value: c.selected })).filter(c => c.value > 0);
  const shortlistPieData = filteredCompanyStats.map(c => ({ name: c.company, value: c.shortlisted })).filter(c => c.value > 0);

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
              <XAxis dataKey="status" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', color: '#111827' }} />
              <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* Company-wise Analytics Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Company-wise Analytics</h2>
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Filter by company..."
              value={companyFilter}
              onChange={e => setCompanyFilter(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-100 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Selections by Company</h3>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, value }) => `${name}: ${value}`}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400 text-sm text-center py-8">No selection data yet</p>
            )}
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Shortlisted by Company</h3>
            {shortlistPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={shortlistPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, value }) => `${name}: ${value}`}>
                    {shortlistPieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400 text-sm text-center py-8">No shortlist data yet</p>
            )}
          </GlassCard>
        </div>

        {/* Company-wise Table */}
        <GlassCard className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Company-wise Breakdown</h3>
          {filteredCompanyStats.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Company</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Applied</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Shortlisted</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-gray-500 uppercase">In Rounds</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Selected</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Rejected</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCompanyStats.map((c, i) => (
                    <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-2.5 px-3 font-medium text-gray-900">{c.company}</td>
                      <td className="py-2.5 px-3 text-center text-gray-600">{c.totalApplied}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="inline-flex items-center justify-center w-8 h-6 rounded bg-blue-100 text-blue-700 text-xs font-semibold">{c.shortlisted}</span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="inline-flex items-center justify-center w-8 h-6 rounded bg-amber-100 text-amber-700 text-xs font-semibold">{c.inRound}</span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="inline-flex items-center justify-center w-8 h-6 rounded bg-green-100 text-green-700 text-xs font-semibold">{c.selected}</span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="inline-flex items-center justify-center w-8 h-6 rounded bg-red-100 text-red-700 text-xs font-semibold">{c.rejected}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-400 text-sm text-center py-4">No company data available</p>
          )}
        </GlassCard>
      </div>
    </div>
  );
}

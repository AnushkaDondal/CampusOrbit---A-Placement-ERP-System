import { useEffect, useState } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../services/api';

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

export default function Analytics() {
  const [data, setData] = useState({ overview: {}, monthly: [], branches: [], companies: [] });

  useEffect(() => {
    Promise.all([
      api.get('/analytics/overview'),
      api.get('/analytics/placement-stats'),
      api.get('/analytics/branch-wise'),
      api.get('/analytics/company-wise'),
    ]).then(([o, p, b, c]) => setData({
      overview: o.data.data,
      monthly: p.data.data.monthly || [],
      branches: b.data.data,
      companies: c.data.data,
    }));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Placement Analytics</h1>
      <div className="grid grid-cols-2 gap-6">
        <GlassCard className="p-6"><h3 className="font-semibold mb-4">Monthly Trend</h3>
          <ResponsiveContainer width="100%" height={200}><LineChart data={data.monthly}>
            <XAxis dataKey="_id.month" stroke="#9ca3af" /><YAxis stroke="#9ca3af" />
            <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb' }} />
            <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} />
          </LineChart></ResponsiveContainer>
        </GlassCard>
        <GlassCard className="p-6"><h3 className="font-semibold mb-4">Branch-wise</h3>
          <ResponsiveContainer width="100%" height={200}><BarChart data={data.branches}>
            <XAxis dataKey="branch" stroke="#9ca3af" /><YAxis stroke="#9ca3af" />
            <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb' }} />
            <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart></ResponsiveContainer>
        </GlassCard>
        <GlassCard className="p-6"><h3 className="font-semibold mb-4">Company-wise</h3>
          <ResponsiveContainer width="100%" height={200}><PieChart>
            <Pie data={data.companies} dataKey="placed" nameKey="company" cx="50%" cy="50%" outerRadius={80}>
              {data.companies.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb' }} />
          </PieChart></ResponsiveContainer>
        </GlassCard>
        <GlassCard className="p-6"><h3 className="font-semibold mb-4">Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-gray-400">Total Placed</span><span className="font-bold">{data.overview.totalPlaced}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Avg Package</span><span className="font-bold">{Math.round(data.overview.avgPackage || 0)} LPA</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Active Drives</span><span className="font-bold">{data.overview.activeDrives}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Integrity Health</span><span className="font-bold text-verified">{data.overview.integrityHealth}%</span></div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

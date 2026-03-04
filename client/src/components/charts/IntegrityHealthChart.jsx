import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export function IntegrityHealthChart({ data = {} }) {
  const COLORS = { verified: '#10b981', pending: '#f59e0b', tampered: '#ef4444' };
  const chartData = [
    { name: 'Verified', value: data.verified, color: COLORS.verified },
    { name: 'Pending', value: data.pending, color: COLORS.pending },
  ];
  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={chartData} dataKey="value" cx="50%" cy="50%" innerRadius={60} outerRadius={80}>
          {chartData.map((d, i) => <Cell key={i} fill={d.color} />)}
        </Pie>
        <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb' }} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

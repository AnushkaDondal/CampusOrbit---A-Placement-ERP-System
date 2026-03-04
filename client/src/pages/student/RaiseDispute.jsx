import { useState, useEffect } from 'react';
import { useApplicationStore } from '../../stores/applicationStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function RaiseDispute() {
  const { myApps, fetchMyApps } = useApplicationStore();
  const [form, setForm] = useState({ applicationId: '', title: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchMyApps(); }, []);

  const submit = async () => {
    setSubmitting(true);
    try {
      await api.post('/disputes', form);
      toast.success('Dispute submitted to blockchain governance');
      setForm({ applicationId: '', title: '', description: '' });
    } catch {} finally { setSubmitting(false); }
  };

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-bold">Raise a Dispute</h1>
      <GlassCard className="p-6 space-y-4">
        <div>
          <label className="text-sm text-gray-400">Application</label>
          <select value={form.applicationId} onChange={e => setForm(p => ({ ...p, applicationId: e.target.value }))}
            className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm">
            <option value="">Select application</option>
            {myApps.map(a => (
              <option key={a._id} value={a._id}>{a.driveId?.title || a._id}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm text-gray-400">Title</label>
          <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
            className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm" />
        </div>
        <div>
          <label className="text-sm text-gray-400">Description</label>
          <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            rows={4} className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm resize-none" />
        </div>
        <NeonButton onClick={submit} disabled={submitting || !form.applicationId || !form.title} className="w-full">
          {submitting ? 'Submitting to blockchain...' : 'Submit Dispute'}
        </NeonButton>
      </GlassCard>
    </div>
  );
}

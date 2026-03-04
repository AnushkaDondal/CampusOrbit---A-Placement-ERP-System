import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDriveStore } from '../../stores/driveStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import api from '../../services/api';
import toast from 'react-hot-toast';

const STEPS = ['Company', 'Eligibility', 'Timeline', 'Review'];

export default function CreateDrive() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ companyId: '', skillsRequired: '', description: '', eligibility: { minCgpa: 6, maxBacklogs: 2, allowedBranches: [] }, timeline: {}, roles: [] });
  const [companies, setCompanies] = useState([]);
  const { createDrive } = useDriveStore();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/drives/companies').then(r => setCompanies(r.data.data.companies || []));
  }, []);

  const update = (section, key, value) => setForm(p => ({ ...p, [section]: { ...p[section], [key]: value } }));
  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async () => {
    try {
      const payload = {
        ...form,
        skillsRequired: form.skillsRequired?.split(',').map(s => s.trim()).filter(Boolean),
      };
      const drive = await createDrive(payload);
      toast.success('Drive created!');
      navigate(drive?._id ? `/tpo/drives/${drive._id}` : '/tpo/drives');
    } catch {}
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Create Drive</h1>

      {/* Step indicators */}
      <div className="flex gap-2">
        {STEPS.map((s, i) => (
          <div key={s} className={`flex-1 h-1 rounded-full ${i <= step ? 'bg-accent' : 'bg-border-glass'}`} />
        ))}
      </div>
      <div className="text-sm text-gray-400">{STEPS[step]}</div>

      <GlassCard className="p-6 space-y-4">
        {step === 0 && (
          <>
            <div><label className="text-sm text-gray-400">Drive Title</label>
              <input name="title" value={form.title || ''} onChange={handleChange}
                className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm" /></div>
            <div><label className="text-sm text-gray-400">Company</label>
              <select name="companyId" value={form.companyId} onChange={handleChange}
                className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm">
                <option value="">Select Company</option>
                {companies.map(c => (
                  <option key={c._id} value={c._id}>
                    {c.companyProfile?.companyName || c.name}
                  </option>
                ))}
              </select></div>
            <div><label className="text-sm text-gray-400">Skills Required</label>
              <input name="skillsRequired" value={form.skillsRequired} onChange={handleChange}
                placeholder="React, Node.js, MongoDB (comma-separated)"
                className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm" /></div>
            <div><label className="text-sm text-gray-400">Job Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows="3"
                className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm" /></div>
          </>
        )}
        {step === 1 && (
          <>
            <div><label className="text-sm text-gray-400">Min CGPA</label>
              <input type="number" value={form.eligibility.minCgpa} onChange={e => update('eligibility', 'minCgpa', +e.target.value)}
                className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm" /></div>
            <div><label className="text-sm text-gray-400">Max Backlogs</label>
              <input type="number" value={form.eligibility.maxBacklogs} onChange={e => update('eligibility', 'maxBacklogs', +e.target.value)}
                className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm" /></div>
            <div><label className="text-sm text-gray-400">Allowed Branches (comma separated)</label>
              <input value={form.eligibility.allowedBranches.join(', ')} onChange={e => update('eligibility', 'allowedBranches', e.target.value.split(',').map(s => s.trim()))}
                className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm" /></div>
          </>
        )}
        {step === 2 && (
          <>
            <div><label className="text-sm text-gray-400">Registration End</label>
              <input type="date" onChange={e => update('timeline', 'registrationEnd', e.target.value)}
                className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm" /></div>
            <div><label className="text-sm text-gray-400">Drive Date</label>
              <input type="date" onChange={e => update('timeline', 'driveDate', e.target.value)}
                className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm" /></div>
          </>
        )}
        {step === 3 && (
          <div className="space-y-2 text-sm">
            <div><span className="text-gray-400">Title:</span> {form.title}</div>
            <div><span className="text-gray-400">Company:</span> {companies.find(c => c._id === form.companyId)?.companyProfile?.companyName || companies.find(c => c._id === form.companyId)?.name || '—'}</div>
            <div><span className="text-gray-400">Skills:</span> {form.skillsRequired || '—'}</div>
            <div><span className="text-gray-400">Description:</span> {form.description || '—'}</div>
            <div><span className="text-gray-400">Min CGPA:</span> {form.eligibility.minCgpa}</div>
            <div><span className="text-gray-400">Max Backlogs:</span> {form.eligibility.maxBacklogs}</div>
          </div>
        )}
      </GlassCard>

      <div className="flex gap-3">
        {step > 0 && <NeonButton variant="secondary" onClick={() => setStep(s => s - 1)}>Back</NeonButton>}
        {step < STEPS.length - 1
          ? <NeonButton onClick={() => setStep(s => s + 1)}>Next</NeonButton>
          : <NeonButton onClick={submit}>Create Drive</NeonButton>
        }
      </div>
    </div>
  );
}

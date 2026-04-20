import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDriveStore } from '../../stores/driveStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { ChevronDown } from 'lucide-react';

const STEPS = ['Company', 'Eligibility', 'Timeline', 'Review'];

const BRANCH_OPTIONS = [
  'Computer Engineering',
  'Information Technology',
  'Electronics & Telecommunication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical Engineering',
  'Chemical Engineering',
  'Artificial Intelligence & Data Science',
  'CS (AI & ML)',
];

const fieldClass = 'w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm';

export default function CreateDrive() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    companyId: '', skillsRequired: '', description: '',
    eligibility: { minCgpa: 6, maxBacklogs: 2, allowedBranches: [] },
    salaryRange: { min: '', max: '' },
    timeline: {},
    roles: [],
  });
  const [companies, setCompanies] = useState([]);
  const [branchDropdownOpen, setBranchDropdownOpen] = useState(false);
  const { createDrive } = useDriveStore();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/drives/companies').then(r => setCompanies(r.data.data.companies || []));
  }, []);

  const update = (section, key, value) => setForm(p => ({ ...p, [section]: { ...p[section], [key]: value } }));
  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const toggleBranch = (branch) => {
    const current = form.eligibility.allowedBranches;
    const next = current.includes(branch)
      ? current.filter(b => b !== branch)
      : [...current, branch];
    update('eligibility', 'allowedBranches', next);
  };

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

  const selectedCompany = companies.find(c => c._id === form.companyId);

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
              <input name="title" value={form.title || ''} onChange={handleChange} className={fieldClass} /></div>
            <div><label className="text-sm text-gray-400">Company</label>
              <select name="companyId" value={form.companyId} onChange={handleChange} className={fieldClass}>
                <option value="">Select Company</option>
                {companies.map(c => (
                  <option key={c._id} value={c._id}>
                    {c.companyProfile?.companyName || c.name}
                  </option>
                ))}
              </select></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="text-sm text-gray-400">Min Salary (LPA)</label>
                <input type="number" value={form.salaryRange.min} onChange={e => update('salaryRange', 'min', e.target.value)}
                  placeholder="e.g. 4" className={fieldClass} /></div>
              <div><label className="text-sm text-gray-400">Max Salary (LPA)</label>
                <input type="number" value={form.salaryRange.max} onChange={e => update('salaryRange', 'max', e.target.value)}
                  placeholder="e.g. 12" className={fieldClass} /></div>
            </div>
            <div><label className="text-sm text-gray-400">Skills Required</label>
              <input name="skillsRequired" value={form.skillsRequired} onChange={handleChange}
                placeholder="React, Node.js, MongoDB (comma-separated)" className={fieldClass} /></div>
            <div><label className="text-sm text-gray-400">Job Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows="3" className={fieldClass} /></div>
          </>
        )}
        {step === 1 && (
          <>
            <div><label className="text-sm text-gray-400">Min CGPA</label>
              <input type="number" value={form.eligibility.minCgpa} onChange={e => update('eligibility', 'minCgpa', +e.target.value)}
                className={fieldClass} /></div>
            <div><label className="text-sm text-gray-400">Max Backlogs</label>
              <input type="number" value={form.eligibility.maxBacklogs} onChange={e => update('eligibility', 'maxBacklogs', +e.target.value)}
                className={fieldClass} /></div>

            {/* Branch multi-select dropdown */}
            <div className="relative">
              <label className="text-sm text-gray-400">Allowed Branches</label>
              <button type="button" onClick={() => setBranchDropdownOpen(!branchDropdownOpen)}
                className={`${fieldClass} flex items-center justify-between text-left cursor-pointer`}>
                <span className={form.eligibility.allowedBranches.length ? 'text-gray-900' : 'text-gray-400'}>
                  {form.eligibility.allowedBranches.length
                    ? `${form.eligibility.allowedBranches.length} branch${form.eligibility.allowedBranches.length > 1 ? 'es' : ''} selected`
                    : 'Select branches'}
                </span>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${branchDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              {branchDropdownOpen && (
                <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                  {BRANCH_OPTIONS.map(branch => (
                    <label key={branch} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer text-sm">
                      <input type="checkbox" checked={form.eligibility.allowedBranches.includes(branch)}
                        onChange={() => toggleBranch(branch)}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                      {branch}
                    </label>
                  ))}
                </div>
              )}
              {form.eligibility.allowedBranches.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {form.eligibility.allowedBranches.map(b => (
                    <span key={b} className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-medium">
                      {b}
                      <button type="button" onClick={() => toggleBranch(b)} className="text-indigo-400 hover:text-indigo-600">&times;</button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <div><label className="text-sm text-gray-400">Start Time (drive goes live)</label>
              <input type="datetime-local" value={form.timeline.startTime || ''} onChange={e => update('timeline', 'startTime', e.target.value)}
                className={fieldClass} />
              <p className="text-xs text-gray-400 mt-1">Leave empty to publish manually. If set, drive auto-publishes at this time.</p>
            </div>
            <div><label className="text-sm text-gray-400">Registration Start</label>
              <input type="date" value={form.timeline.registrationStart || ''} onChange={e => update('timeline', 'registrationStart', e.target.value)}
                className={fieldClass} /></div>
            <div><label className="text-sm text-gray-400">Registration End</label>
              <input type="date" value={form.timeline.registrationEnd || ''} onChange={e => update('timeline', 'registrationEnd', e.target.value)}
                className={fieldClass} /></div>
            <div><label className="text-sm text-gray-400">Drive Date</label>
              <input type="date" value={form.timeline.driveDate || ''} onChange={e => update('timeline', 'driveDate', e.target.value)}
                className={fieldClass} /></div>
          </>
        )}
        {step === 3 && (
          <div className="space-y-2 text-sm">
            <div><span className="text-gray-400">Title:</span> {form.title || '—'}</div>
            <div><span className="text-gray-400">Company:</span> {selectedCompany?.companyProfile?.companyName || selectedCompany?.name || '—'}</div>
            <div><span className="text-gray-400">Salary Range:</span> {form.salaryRange.min && form.salaryRange.max ? `${form.salaryRange.min} - ${form.salaryRange.max} LPA` : '—'}</div>
            <div><span className="text-gray-400">Skills:</span> {form.skillsRequired || '—'}</div>
            <div><span className="text-gray-400">Description:</span> {form.description || '—'}</div>
            <div><span className="text-gray-400">Min CGPA:</span> {form.eligibility.minCgpa}</div>
            <div><span className="text-gray-400">Max Backlogs:</span> {form.eligibility.maxBacklogs}</div>
            <div><span className="text-gray-400">Branches:</span> {form.eligibility.allowedBranches.join(', ') || 'All'}</div>
            {form.timeline.startTime && <div><span className="text-gray-400">Start Time:</span> {new Date(form.timeline.startTime).toLocaleString()}</div>}
            {form.timeline.registrationStart && <div><span className="text-gray-400">Registration Start:</span> {form.timeline.registrationStart}</div>}
            {form.timeline.registrationEnd && <div><span className="text-gray-400">Registration End:</span> {form.timeline.registrationEnd}</div>}
            {form.timeline.driveDate && <div><span className="text-gray-400">Drive Date:</span> {form.timeline.driveDate}</div>}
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

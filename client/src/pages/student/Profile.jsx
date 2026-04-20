import { useEffect, useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import { IntegrityBadge } from '../../components/ui/IntegrityBadge';
import { AuditTrail } from '../../components/shared/AuditTrail';
import api from '../../services/api';
import toast from 'react-hot-toast';

const REQUIRED_FIELDS = ['prnNumber', 'branch', 'year', 'phone'];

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

function validateProfile(form) {
  const errors = {};
  if (!form.prnNumber?.toString().trim()) errors.prnNumber = 'PRN Number is required';
  if (!form.branch?.toString().trim()) errors.branch = 'Branch is required';
  if (!form.year || form.year < 1 || form.year > 5) errors.year = 'Year must be between 1 and 5';
  if (!form.phone?.toString().trim()) errors.phone = 'Phone number is required';
  else if (!/^\d{10}$/.test(form.phone.toString().trim())) errors.phone = 'Phone must be 10 digits';

  if (form.tenthPercentage !== '' && form.tenthPercentage != null) {
    const v = Number(form.tenthPercentage);
    if (isNaN(v) || v < 0 || v > 100) errors.tenthPercentage = 'Must be between 0 and 100';
  }
  if (form.twelfthPercentage !== '' && form.twelfthPercentage != null) {
    const v = Number(form.twelfthPercentage);
    if (isNaN(v) || v < 0 || v > 100) errors.twelfthPercentage = 'Must be between 0 and 100';
  }

  const ywc = form.yearWiseCgpa || {};
  for (const [key, label] of [['firstYear', 'First Year'], ['secondYear', 'Second Year'], ['thirdYear', 'Third Year'], ['finalFirstSem', 'Final Year (Sem 1)']]) {
    if (ywc[key] !== '' && ywc[key] != null) {
      const v = Number(ywc[key]);
      if (isNaN(v) || v < 0 || v > 10) errors[`cgpa_${key}`] = `${label} CGPA must be 0-10`;
    }
  }
  return errors;
}

export default function Profile() {
  const { user, getMe } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [integrity, setIntegrity] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [resumeUploading, setResumeUploading] = useState(false);
  const [resumeInfo, setResumeInfo] = useState(null);

  useEffect(() => {
    if (user?._id) {
      api.get(`/students/${user._id}`).then(r => {
        setProfile(r.data.data);
        const p = r.data.data.profile || {};
        setForm({
          ...p,
          skills: Array.isArray(p.skills) ? p.skills.join(', ') : (p.skills || ''),
          yearWiseCgpa: p.yearWiseCgpa || { firstYear: '', secondYear: '', thirdYear: '', finalFirstSem: '' },
          tenthPercentage: p.tenthPercentage ?? '',
          twelfthPercentage: p.twelfthPercentage ?? '',
          projects: p.projects || [],
        });
      });
      api.get(`/students/${user._id}/integrity`).then(r => setIntegrity(r.data.data));
    }
  }, [user]);

  useEffect(() => {
    if (profile?.profile?.resumeCID) {
      setResumeInfo({ cid: profile.profile.resumeCID, hash: profile.profile.resumeHash });
    }
  }, [profile]);

  const save = async () => {
    const validationErrors = validateProfile(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      toast.error('Please fix the validation errors');
      return;
    }
    try {
      const payload = {
        ...form,
        skills: typeof form.skills === 'string'
          ? form.skills.split(',').map(s => s.trim()).filter(Boolean)
          : form.skills,
      };
      await api.put(`/students/${user._id}/profile`, { profile: payload });
      toast.success('Profile updated');
      setIsEditing(false);
      setErrors({});
      getMe();
    } catch {
      // error shown by interceptor
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    setResumeUploading(true);
    try {
      const { data } = await api.post(`/students/${user._id}/resume`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResumeInfo(data.data);
      toast.success('Resume uploaded successfully!');
    } catch {
      // error shown by interceptor
    } finally {
      setResumeUploading(false);
    }
  };

  const inputClass = 'w-full bg-gray-100 border border-gray-200 rounded-lg px-3 py-1.5 text-sm mt-1';
  const errorInputClass = 'w-full bg-red-50 border border-red-300 rounded-lg px-3 py-1.5 text-sm mt-1';
  const labelClass = 'text-xs text-gray-400';
  const errorClass = 'text-xs text-red-500 mt-1';

  const handleFieldChange = (key, value) => {
    setForm(p => ({ ...p, [key]: value }));
    if (errors[key]) setErrors(p => ({ ...p, [key]: undefined }));
  };

  const handleCgpaChange = (field, value) => {
    setForm(p => ({
      ...p,
      yearWiseCgpa: { ...p.yearWiseCgpa, [field]: value },
    }));
    if (errors[`cgpa_${field}`]) setErrors(p => ({ ...p, [`cgpa_${field}`]: undefined }));
  };

  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 space-y-6">
        {/* Basic Info */}
        <GlassCard className="p-6">
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-lg font-semibold">Profile</h2>
            <NeonButton variant="secondary" onClick={() => { setIsEditing(!isEditing); setErrors({}); }}>
              {isEditing ? 'Cancel' : 'Edit'}
            </NeonButton>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { key: 'prnNumber', label: 'PRN Number' },
              { key: 'branch', label: 'Branch', dropdown: BRANCH_OPTIONS },
              { key: 'year', label: 'Year', type: 'number' },
              { key: 'backlogs', label: 'Backlogs', type: 'number' },
              { key: 'phone', label: 'Phone' },
            ].map(({ key, label, type = 'text', dropdown }) => (
              <div key={key}>
                <label className={labelClass}>{label}{REQUIRED_FIELDS.includes(key) && <span className="text-red-500"> *</span>}</label>
                {isEditing ? (
                  <>
                    {dropdown ? (
                      <select value={form[key] || ''} onChange={e => handleFieldChange(key, e.target.value)}
                        className={errors[key] ? errorInputClass : inputClass}>
                        <option value="">Select {label}</option>
                        {dropdown.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    ) : (
                      <input type={type} value={form[key] || ''} onChange={e => handleFieldChange(key, e.target.value)}
                        className={errors[key] ? errorInputClass : inputClass} />
                    )}
                    {errors[key] && <p className={errorClass}>{errors[key]}</p>}
                  </>
                ) : (
                  <div className="text-sm text-gray-900 mt-1">{profile?.profile?.[key] || '—'}</div>
                )}
              </div>
            ))}
          </div>
        </GlassCard>

        {/* 10th & 12th Marks */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">Academic Marks</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              { key: 'tenthPercentage', label: '10th Percentage' },
              { key: 'twelfthPercentage', label: '12th Percentage' },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className={labelClass}>{label}</label>
                {isEditing ? (
                  <>
                    <input type="number" step="0.01" min="0" max="100"
                      value={form[key] ?? ''}
                      onChange={e => handleFieldChange(key, e.target.value)}
                      placeholder="e.g. 85.5"
                      className={errors[key] ? errorInputClass : inputClass} />
                    {errors[key] && <p className={errorClass}>{errors[key]}</p>}
                  </>
                ) : (
                  <div className="text-sm text-gray-900 mt-1">
                    {profile?.profile?.[key] != null ? `${profile.profile[key]}%` : '—'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Year-wise CGPA */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">Year-wise CGPA</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              { key: 'firstYear', label: 'First Year' },
              { key: 'secondYear', label: 'Second Year' },
              { key: 'thirdYear', label: 'Third Year' },
              { key: 'finalFirstSem', label: 'Final Year (Sem 1)' },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className={labelClass}>{label}</label>
                {isEditing ? (
                  <>
                    <input type="number" step="0.01" min="0" max="10"
                      value={form.yearWiseCgpa?.[key] || ''}
                      onChange={e => handleCgpaChange(key, e.target.value)}
                      className={errors[`cgpa_${key}`] ? errorInputClass : inputClass} />
                    {errors[`cgpa_${key}`] && <p className={errorClass}>{errors[`cgpa_${key}`]}</p>}
                  </>
                ) : (
                  <div className="text-sm text-gray-900 mt-1">
                    {profile?.profile?.yearWiseCgpa?.[key] || '—'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </GlassCard>

        {/* College Info (editable) */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">College Information</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              { key: 'collegeName', label: 'College Name' },
              { key: 'collegeAddress', label: 'College Address' },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className={labelClass}>{label}</label>
                {isEditing ? (
                  <input type="text" value={form[key] || ''} onChange={e => handleFieldChange(key, e.target.value)}
                    className={inputClass} />
                ) : (
                  <div className="text-sm text-gray-900 mt-1">{profile?.profile?.[key] || '—'}</div>
                )}
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Links & Skills */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">Links & Skills</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              { key: 'skills', label: 'Skills (comma separated)' },
              { key: 'linkedIn', label: 'LinkedIn URL' },
              { key: 'github', label: 'GitHub URL' },
            ].map(({ key, label }) => (
              <div key={key} className={key === 'skills' ? 'col-span-2' : ''}>
                <label className={labelClass}>{label}</label>
                {isEditing ? (
                  <input type="text" value={form[key] || ''} onChange={e => handleFieldChange(key, e.target.value)}
                    className={inputClass} />
                ) : (
                  <div className="text-sm text-gray-900 mt-1">
                    {key === 'skills'
                      ? (Array.isArray(profile?.profile?.skills) ? profile.profile.skills.join(', ') : profile?.profile?.skills) || '—'
                      : profile?.profile?.[key] || '—'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Projects */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">Projects</h2>
          {isEditing ? (
            <div className="space-y-4">
              {(form.projects || []).map((proj, idx) => (
                <div key={idx} className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="text-xs text-gray-400">Project {idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => setForm(p => ({ ...p, projects: p.projects.filter((_, i) => i !== idx) }))}
                      className="text-xs text-red-500 hover:underline"
                    >Remove</button>
                  </div>
                  <input
                    placeholder="Project Title"
                    value={proj.title || ''}
                    onChange={e => {
                      const updated = [...form.projects];
                      updated[idx] = { ...updated[idx], title: e.target.value };
                      setForm(p => ({ ...p, projects: updated }));
                    }}
                    className={inputClass}
                  />
                  <textarea
                    placeholder="Brief description"
                    rows={2}
                    value={proj.description || ''}
                    onChange={e => {
                      const updated = [...form.projects];
                      updated[idx] = { ...updated[idx], description: e.target.value };
                      setForm(p => ({ ...p, projects: updated }));
                    }}
                    className={`${inputClass} resize-none`}
                  />
                  <input
                    placeholder="Tech stack (comma separated, e.g. React, Node.js)"
                    value={Array.isArray(proj.techStack) ? proj.techStack.join(', ') : (proj.techStack || '')}
                    onChange={e => {
                      const updated = [...form.projects];
                      updated[idx] = { ...updated[idx], techStack: e.target.value.split(',').map(s => s.trim()).filter(Boolean) };
                      setForm(p => ({ ...p, projects: updated }));
                    }}
                    className={inputClass}
                  />
                  <input
                    placeholder="Project link (GitHub, live demo, etc.)"
                    value={proj.link || ''}
                    onChange={e => {
                      const updated = [...form.projects];
                      updated[idx] = { ...updated[idx], link: e.target.value };
                      setForm(p => ({ ...p, projects: updated }));
                    }}
                    className={inputClass}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() => setForm(p => ({
                  ...p,
                  projects: [...(p.projects || []), { title: '', description: '', techStack: [], link: '' }],
                }))}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                + Add Project
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {profile?.profile?.projects?.length > 0 ? profile.profile.projects.map((proj, idx) => (
                <div key={idx} className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <div className="font-medium text-sm text-gray-900">{proj.title}</div>
                  {proj.description && <p className="text-xs text-gray-500 mt-1">{proj.description}</p>}
                  {proj.techStack?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {proj.techStack.map((t, i) => (
                        <span key={i} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{t}</span>
                      ))}
                    </div>
                  )}
                  {proj.link && (
                    <a href={proj.link} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline mt-1 inline-block">
                      View Project ↗
                    </a>
                  )}
                </div>
              )) : (
                <p className="text-sm text-gray-400">No projects added yet.</p>
              )}
            </div>
          )}
        </GlassCard>

        {/* Achievements */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">Achievements</h2>
          {isEditing ? (
            <textarea rows={4} value={form.achievements || ''}
              onChange={e => handleFieldChange('achievements', e.target.value)}
              placeholder="List your achievements, certifications, hackathon wins, etc."
              className={`${inputClass} resize-none`} />
          ) : (
            <div className="text-sm text-gray-900 whitespace-pre-line">
              {profile?.profile?.achievements || '—'}
            </div>
          )}
        </GlassCard>

        {/* Resume */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">Resume</h2>
          {resumeInfo?.cid ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Resume uploaded to IPFS
              </div>
              <div className="text-xs text-gray-400 font-mono break-all">CID: {resumeInfo.cid}</div>
              <a
                href={`https://ipfs.io/ipfs/${resumeInfo.cid}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                View Resume ↗
              </a>
            </div>
          ) : resumeInfo?.fileHash || profile?.profile?.resumeHash ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Resume uploaded (stored locally — IPFS was unavailable)
              </div>
              <div className="text-xs text-gray-400 font-mono break-all">Hash: {resumeInfo?.fileHash || profile?.profile?.resumeHash}</div>
            </div>
          ) : (
            <p className="text-sm text-gray-400 mb-3">No resume uploaded yet.</p>
          )}
          <div className="mt-4">
            <label className="cursor-pointer">
              <input
                type="file"
                accept=".pdf,image/png,image/jpeg"
                className="hidden"
                onChange={handleResumeUpload}
                disabled={resumeUploading}
              />
              <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                resumeUploading
                  ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                  : 'bg-white text-indigo-600 border-indigo-200 hover:bg-indigo-50 cursor-pointer'
              }`}>
                {resumeUploading ? 'Uploading...' : resumeInfo?.cid ? 'Replace Resume' : 'Upload Resume'}
              </span>
            </label>
            <p className="text-xs text-gray-400 mt-1.5">PDF, PNG or JPG · Max 5 MB</p>
          </div>
        </GlassCard>

        {isEditing && <NeonButton onClick={save} className="w-full">Save Changes</NeonButton>}
      </div>

      <div className="space-y-4">
        <IntegrityBadge status={integrity?.chain?.length ? 'VERIFIED' : 'PENDING'} hash={profile?.integrityHash} />
        <AuditTrail entries={integrity?.chain || []} />
      </div>
    </div>
  );
}

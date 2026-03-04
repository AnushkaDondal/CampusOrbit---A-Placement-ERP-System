import { useEffect, useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import { IntegrityBadge } from '../../components/ui/IntegrityBadge';
import { AuditTrail } from '../../components/shared/AuditTrail';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, getMe } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [integrity, setIntegrity] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    if (user?._id) {
      api.get(`/students/${user._id}`).then(r => {
        setProfile(r.data.data);
        const p = r.data.data.profile || {};
        setForm({
          ...p,
          yearWiseCgpa: p.yearWiseCgpa || { firstYear: '', secondYear: '', thirdYear: '', finalFirstSem: '' },
        });
      });
      api.get(`/students/${user._id}/integrity`).then(r => setIntegrity(r.data.data));
    }
  }, [user]);

  const save = async () => {
    await api.put(`/students/${user._id}/profile`, { profile: form });
    toast.success('Profile updated');
    setIsEditing(false);
    getMe();
  };

  const inputClass = 'w-full bg-gray-100 border border-gray-200 rounded-lg px-3 py-1.5 text-sm mt-1';
  const readonlyInputClass = 'w-full bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5 text-sm mt-1 text-gray-500 cursor-not-allowed';
  const labelClass = 'text-xs text-gray-400';

  const handleFieldChange = (key, value) => {
    setForm(p => ({ ...p, [key]: value }));
  };

  const handleCgpaChange = (field, value) => {
    setForm(p => ({
      ...p,
      yearWiseCgpa: { ...p.yearWiseCgpa, [field]: value },
    }));
  };

  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 space-y-6">
        {/* Basic Info */}
        <GlassCard className="p-6">
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-lg font-semibold">Profile</h2>
            <NeonButton variant="secondary" onClick={() => setIsEditing(!isEditing)}>
              {isEditing ? 'Cancel' : 'Edit'}
            </NeonButton>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { key: 'prnNumber', label: 'PRN Number' },
              { key: 'branch', label: 'Branch' },
              { key: 'year', label: 'Year', type: 'number' },
              { key: 'backlogs', label: 'Backlogs', type: 'number' },
              { key: 'phone', label: 'Phone' },
            ].map(({ key, label, type = 'text' }) => (
              <div key={key}>
                <label className={labelClass}>{label}</label>
                {isEditing ? (
                  <input type={type} value={form[key] || ''} onChange={e => handleFieldChange(key, e.target.value)}
                    className={inputClass} />
                ) : (
                  <div className="text-sm text-gray-900 mt-1">{profile?.profile?.[key] || '—'}</div>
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
                  <input type="number" step="0.01" min="0" max="10"
                    value={form.yearWiseCgpa?.[key] || ''}
                    onChange={e => handleCgpaChange(key, e.target.value)}
                    className={inputClass} />
                ) : (
                  <div className="text-sm text-gray-900 mt-1">
                    {profile?.profile?.yearWiseCgpa?.[key] || '—'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </GlassCard>

        {/* College Info (read-only) */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">College Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>College Name</label>
              <input type="text" value={profile?.profile?.collegeName || '—'} readOnly className={readonlyInputClass} />
            </div>
            <div>
              <label className={labelClass}>College Address</label>
              <input type="text" value={profile?.profile?.collegeAddress || '—'} readOnly className={readonlyInputClass} />
            </div>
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
                  <div className="text-sm text-gray-900 mt-1">{profile?.profile?.[key] || '—'}</div>
                )}
              </div>
            ))}
          </div>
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

        {isEditing && <NeonButton onClick={save} className="w-full">Save Changes</NeonButton>}
      </div>

      <div className="space-y-4">
        <IntegrityBadge status={integrity?.chain?.length ? 'VERIFIED' : 'PENDING'} hash={profile?.integrityHash} />
        <AuditTrail entries={integrity?.chain || []} />
      </div>
    </div>
  );
}

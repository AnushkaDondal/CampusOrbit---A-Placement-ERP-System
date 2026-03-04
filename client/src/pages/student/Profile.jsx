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
      api.get(`/students/${user._id}`).then(r => { setProfile(r.data.data); setForm(r.data.data.profile || {}); });
      api.get(`/students/${user._id}/integrity`).then(r => setIntegrity(r.data.data));
    }
  }, [user]);

  const save = async () => {
    await api.put(`/students/${user._id}/profile`, { profile: form });
    toast.success('Profile updated');
    setIsEditing(false);
    getMe();
  };

  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 space-y-6">
        <GlassCard className="p-6">
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-lg font-semibold">Profile</h2>
            <NeonButton variant="secondary" onClick={() => setIsEditing(!isEditing)}>
              {isEditing ? 'Cancel' : 'Edit'}
            </NeonButton>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { key: 'branch', label: 'Branch' }, { key: 'year', label: 'Year', type: 'number' },
              { key: 'cgpa', label: 'CGPA', type: 'number' }, { key: 'backlogs', label: 'Backlogs', type: 'number' },
              { key: 'phone', label: 'Phone' }, { key: 'rollNumber', label: 'Roll Number' },
            ].map(({ key, label, type = 'text' }) => (
              <div key={key}>
                <label className="text-xs text-gray-400">{label}</label>
                {isEditing ? (
                  <input type={type} value={form[key] || ''} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    className="w-full bg-gray-100 border border-gray-200 rounded-lg px-3 py-1.5 text-sm mt-1" />
                ) : (
                  <div className="text-sm text-gray-900 mt-1">{profile?.profile?.[key] || '—'}</div>
                )}
              </div>
            ))}
          </div>

          {isEditing && <NeonButton onClick={save} className="mt-4">Save Changes</NeonButton>}
        </GlassCard>
      </div>

      <div className="space-y-4">
        <IntegrityBadge status={integrity?.chain?.length ? 'VERIFIED' : 'PENDING'} hash={profile?.integrityHash} />
        <AuditTrail entries={integrity?.chain || []} />
      </div>
    </div>
  );
}

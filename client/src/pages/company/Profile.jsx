import { useAuthStore } from '../../stores/authStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { Building2, Mail, Phone, Globe, MapPin, Hash } from 'lucide-react';

export default function CompanyProfile() {
  const { user } = useAuthStore();
  const cp = user?.companyProfile || {};

  const fields = [
    { label: 'Company ID', value: cp.companyId, icon: Hash },
    { label: 'Company Name', value: cp.companyName, icon: Building2 },
    { label: 'Email', value: user?.email, icon: Mail },
    { label: 'Phone', value: cp.phone, icon: Phone },
    { label: 'Address', value: cp.companyAddress, icon: MapPin },
    { label: 'Website', value: cp.website, icon: Globe },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Company Profile</h1>
      <GlassCard className="p-6">
        <div className="grid grid-cols-2 gap-6">
          {fields.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center mt-0.5">
                <Icon className="w-4 h-4 text-gray-500" />
              </div>
              <div>
                <div className="text-sm text-gray-500">{label}</div>
                <div className="font-medium text-gray-900">{value || '-'}</div>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

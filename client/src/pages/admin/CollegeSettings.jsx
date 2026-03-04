import { useState, useEffect } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function CollegeSettings() {
  const [settings, setSettings] = useState({ name: '', code: '', chaincraftApiKey: '', chaincraftBaseUrl: '' });

  useEffect(() => {
    api.get('/admin/college').then(r => {
      const { name, code, chaincraftBaseUrl } = r.data.data.college;
      setSettings(p => ({ ...p, name: name || '', code: code || '', chaincraftBaseUrl: chaincraftBaseUrl || '' }));
    }).catch(() => {});
  }, []);

  const save = async () => {
    try {
      await api.put('/admin/college', settings);
      toast.success('Settings saved');
    } catch {}
  };

  const setupNFT = async () => {
    try {
      await api.post('/admin/college/setup-nft');
      toast.success('NFT collection created');
    } catch {}
  };

  const setupGovernance = async () => {
    try {
      await api.post('/admin/college/setup-governance');
      toast.success('Governance contract deployed');
    } catch {}
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">College Settings</h1>
      <GlassCard className="p-6 space-y-4">
        <h2 className="font-semibold">College Info</h2>
        {[['name', 'College Name', 'text'], ['code', 'College Code', 'text']].map(([key, label, type]) => (
          <div key={key}>
            <label className="text-sm text-gray-400">{label}</label>
            <input type={type} value={settings[key]} onChange={e => setSettings(p => ({ ...p, [key]: e.target.value }))}
              className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm" />
          </div>
        ))}
      </GlassCard>

      <GlassCard className="p-6 space-y-4">
        <h2 className="font-semibold">ChainCraft Configuration</h2>
        <p className="text-xs text-gray-400">Get your API key from deploy-project.online</p>
        <div>
          <label className="text-sm text-gray-400">ChainCraft Base URL</label>
          <input value={settings.chaincraftBaseUrl} onChange={e => setSettings(p => ({ ...p, chaincraftBaseUrl: e.target.value }))}
            className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm" />
        </div>
        <div>
          <label className="text-sm text-gray-400">API Key (stored encrypted)</label>
          <input type="password" value={settings.chaincraftApiKey} onChange={e => setSettings(p => ({ ...p, chaincraftApiKey: e.target.value }))}
            className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 mt-1 text-sm" />
        </div>
        <NeonButton onClick={save}>Save Settings</NeonButton>
      </GlassCard>

      <GlassCard className="p-6 space-y-4">
        <h2 className="font-semibold">Blockchain Setup (one-time)</h2>
        <div className="flex gap-3">
          <NeonButton variant="secondary" onClick={setupNFT}>Create NFT Collection</NeonButton>
          <NeonButton variant="secondary" onClick={setupGovernance}>Deploy Governance</NeonButton>
        </div>
      </GlassCard>
    </div>
  );
}

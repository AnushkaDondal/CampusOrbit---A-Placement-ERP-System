import { useState } from 'react';

const PRESETS = [
  { label: 'Today', days: 0 },
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 30 days', days: 30 },
  { label: 'Custom', days: -1 },
];

export function DateRangeFilter({ onChange }) {
  const [active, setActive] = useState(null);
  const [custom, setCustom] = useState({ from: '', to: '' });

  const handlePreset = (preset) => {
    setActive(preset.label);
    if (preset.days === -1) return;
    const to = new Date();
    const from = new Date();
    if (preset.days > 0) from.setDate(from.getDate() - preset.days);
    else from.setHours(0, 0, 0, 0);
    onChange({ from, to });
  };

  const handleCustom = () => {
    if (custom.from && custom.to) {
      onChange({ from: new Date(custom.from), to: new Date(custom.to) });
    }
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {PRESETS.map(p => (
        <button key={p.label} onClick={() => handlePreset(p)}
          className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
            active === p.label ? 'bg-indigo-50 border-indigo-300 text-indigo-700' : 'border-gray-300 text-gray-600 hover:bg-gray-50'
          }`}>
          {p.label}
        </button>
      ))}
      {active === 'Custom' && (
        <div className="flex items-center gap-2">
          <input type="date" value={custom.from} onChange={e => setCustom(c => ({ ...c, from: e.target.value }))}
            className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm" />
          <span className="text-gray-400">to</span>
          <input type="date" value={custom.to} onChange={e => setCustom(c => ({ ...c, to: e.target.value }))}
            className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm" />
          <button onClick={handleCustom} className="text-sm text-indigo-600 font-medium">Apply</button>
        </div>
      )}
    </div>
  );
}

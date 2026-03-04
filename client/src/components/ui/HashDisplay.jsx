import { Copy, Check } from 'lucide-react';
import { useState } from 'react';

export function HashDisplay({ hash, label }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(hash).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  };

  if (!hash) return null;

  return (
    <div className="flex items-center gap-2">
      {label && <span className="text-xs text-gray-400">{label}:</span>}
      <span className="font-mono text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
        {hash.slice(0, 10)}...{hash.slice(-8)}
      </span>
      <button onClick={copy} aria-label={copied ? 'Copied' : 'Copy hash'} className="text-gray-400 hover:text-indigo-600 transition-colors">
        {copied ? <Check className="w-3 h-3 text-green-600" /> : <Copy className="w-3 h-3" />}
      </button>
    </div>
  );
}

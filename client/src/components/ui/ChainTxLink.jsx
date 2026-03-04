import { ExternalLink } from 'lucide-react';

export function ChainTxLink({ txHash, label = 'View on Chain' }) {
  if (!txHash) return null;
  return (
    <a
      href={`https://deploy-project.online/tx/${txHash}`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-1 text-xs text-accent-secondary hover:text-accent transition-colors"
    >
      <span className="font-mono">{txHash.slice(0, 10)}...{txHash.slice(-8)}</span>
      <ExternalLink className="w-3 h-3" />
    </a>
  );
}

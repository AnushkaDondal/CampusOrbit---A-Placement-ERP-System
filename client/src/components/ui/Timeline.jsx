import { formatDistanceToNow, isValid } from 'date-fns';
import { HashDisplay } from './HashDisplay';

export function Timeline({ entries = [] }) {
  return (
    <div className="space-y-4">
      {entries.map((entry, i) => (
        <div key={i} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className="w-2.5 h-2.5 rounded-full bg-accent mt-1.5 shrink-0" />
            {i < entries.length - 1 && <div className="w-px flex-1 bg-border-glass mt-2" />}
          </div>
          <div className="pb-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-medium text-gray-900 capitalize">{entry.action}</span>
              <span className="text-xs text-gray-400">
                {(() => { const d = new Date(entry.timestamp); return isValid(d) ? formatDistanceToNow(d, { addSuffix: true }) : ''; })()}
              </span>
            </div>
            <HashDisplay hash={entry.hash} label="hash" />
            {entry.signedBy && <HashDisplay hash={entry.signedBy} label="signer" />}
          </div>
        </div>
      ))}
    </div>
  );
}

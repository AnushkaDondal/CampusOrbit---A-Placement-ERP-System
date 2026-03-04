import { useEffect, useState } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { HashDisplay } from '../../components/ui/HashDisplay';
import { formatDistanceToNow, isValid } from 'date-fns';
import api from '../../services/api';

export default function AuditLog() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    api.get('/integrity/audit-log').then(r => setLogs(r.data.data || []));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Audit Log</h1>
      <div className="space-y-3">
        {logs.map((log, i) => (
          <GlassCard key={log._id || i} className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-sm font-medium capitalize">{log.action}</span>
                <span className="text-xs text-gray-400 ml-2">{log.entityType}</span>
              </div>
              <span className="text-xs text-gray-400">
                {(() => { const d = new Date(log.timestamp || log.createdAt); return isValid(d) ? formatDistanceToNow(d, { addSuffix: true }) : ''; })()}
              </span>
            </div>
            <HashDisplay hash={log.newHash || log.hash} label="hash" />
          </GlassCard>
        ))}
        {logs.length === 0 && <div className="text-gray-400 text-center py-8">No audit entries yet.</div>}
      </div>
    </div>
  );
}

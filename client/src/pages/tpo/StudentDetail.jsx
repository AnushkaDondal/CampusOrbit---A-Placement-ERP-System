import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { GlassCard } from '../../components/ui/GlassCard';
import { AuditTrail } from '../../components/shared/AuditTrail';
import { IntegrityBadge } from '../../components/ui/IntegrityBadge';
import api from '../../services/api';

export default function StudentDetail() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [integrity, setIntegrity] = useState(null);

  useEffect(() => {
    api.get(`/students/${id}`).then(r => setStudent(r.data.data));
    api.get(`/students/${id}/integrity`).then(r => setIntegrity(r.data.data));
  }, [id]);

  if (!student) return null;

  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 space-y-6">
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">{student.name}</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[['Email', student.email], ['Branch', student.profile?.branch], ['Year', student.profile?.year], ['CGPA', (() => { const yw = student.profile?.yearWiseCgpa; if (!yw) return '—'; const vals = Object.values(yw).filter(v => v > 0); return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : '—'; })()], ['Backlogs', student.profile?.backlogs], ['Roll No', student.profile?.rollNumber]].map(([k, v]) => (
              <div key={k}><span className="text-gray-400">{k}</span><div className="font-medium">{v || '—'}</div></div>
            ))}
          </div>
        </GlassCard>
      </div>
      <div className="space-y-4">
        <IntegrityBadge status={integrity?.chain?.length ? 'VERIFIED' : 'PENDING'} hash={student.integrityHash} />
        <AuditTrail entries={integrity?.chain || []} />
      </div>
    </div>
  );
}

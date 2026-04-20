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

  const p = student.profile || {};
  const yw = p.yearWiseCgpa || {};
  const cgpaVals = Object.values(yw).filter(v => v > 0);
  const avgCgpa = cgpaVals.length ? (cgpaVals.reduce((a, b) => a + b, 0) / cgpaVals.length).toFixed(2) : null;

  const labelClass = 'text-xs text-gray-400';
  const valueClass = 'text-sm font-medium text-gray-900 mt-0.5';

  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 space-y-6">
        {/* Basic Info */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">{student.name}</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              ['Email', student.email],
              ['PRN', p.prnNumber],
              ['Branch', p.branch],
              ['Year', p.year],
              ['Phone', p.phone],
              ['Avg CGPA', avgCgpa],
              ['Backlogs', p.backlogs ?? 0],
            ].map(([k, v]) => (
              <div key={k}>
                <span className={labelClass}>{k}</span>
                <div className={valueClass}>{v ?? '—'}</div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Academic Marks */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">Academic Marks</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className={labelClass}>10th Percentage</span>
              <div className={valueClass}>{p.tenthPercentage != null ? `${p.tenthPercentage}%` : '—'}</div>
            </div>
            <div>
              <span className={labelClass}>12th Percentage</span>
              <div className={valueClass}>{p.twelfthPercentage != null ? `${p.twelfthPercentage}%` : '—'}</div>
            </div>
          </div>
        </GlassCard>

        {/* Year-wise CGPA */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">Year-wise CGPA</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              ['First Year', yw.firstYear],
              ['Second Year', yw.secondYear],
              ['Third Year', yw.thirdYear],
              ['Final Year (Sem 1)', yw.finalFirstSem],
            ].map(([k, v]) => (
              <div key={k}>
                <span className={labelClass}>{k}</span>
                <div className={valueClass}>{v || '—'}</div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* College Info */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">College Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className={labelClass}>College Name</span>
              <div className={valueClass}>{p.collegeName || '—'}</div>
            </div>
            <div>
              <span className={labelClass}>College Address</span>
              <div className={valueClass}>{p.collegeAddress || '—'}</div>
            </div>
          </div>
        </GlassCard>

        {/* Skills & Links */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">Links & Skills</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <span className={labelClass}>Skills</span>
              <div className={valueClass}>
                {Array.isArray(p.skills) && p.skills.length > 0
                  ? <div className="flex flex-wrap gap-1.5 mt-1">{p.skills.map(s => (
                      <span key={s} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-xs font-medium">{s}</span>
                    ))}</div>
                  : '—'}
              </div>
            </div>
            <div>
              <span className={labelClass}>LinkedIn</span>
              <div className={valueClass}>
                {p.linkedIn ? <a href={p.linkedIn} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-700">{p.linkedIn}</a> : '—'}
              </div>
            </div>
            <div>
              <span className={labelClass}>GitHub</span>
              <div className={valueClass}>
                {p.github ? <a href={p.github} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-700">{p.github}</a> : '—'}
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Achievements */}
        {p.achievements && (
          <GlassCard className="p-6">
            <h2 className="text-lg font-semibold mb-4">Achievements</h2>
            <div className="text-sm text-gray-900 whitespace-pre-line">{p.achievements}</div>
          </GlassCard>
        )}

        {/* Resume */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold mb-3">Resume</h2>
          {p.resumeCID ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Resume uploaded
              </div>
              <a
                href={`https://ipfs.io/ipfs/${p.resumeCID}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                View Resume ↗
              </a>
            </div>
          ) : (
            <p className="text-sm text-gray-400">No resume uploaded.</p>
          )}
        </GlassCard>
      </div>

      <div className="space-y-4">
        <IntegrityBadge status={integrity?.chain?.length ? 'VERIFIED' : 'PENDING'} hash={student.integrityHash} />
        <AuditTrail entries={integrity?.chain || []} />
      </div>
    </div>
  );
}

import { useEffect } from 'react';
import { useAiStore } from '../../stores/aiStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { Brain, Calendar } from 'lucide-react';

export default function AiShortlists() {
  const { shortlists, fetchShortlists, isLoading } = useAiStore();

  useEffect(() => { fetchShortlists(); }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">AI Shortlists</h1>

      {isLoading ? (
        <div className="text-gray-500">Loading...</div>
      ) : shortlists.length === 0 ? (
        <GlassCard className="p-8 text-center text-gray-500">
          No AI shortlists yet. Run AI filtering on a drive to generate one.
        </GlassCard>
      ) : (
        <div className="space-y-4">
          {shortlists.map(sl => (
            <GlassCard key={sl._id} className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                    <Brain className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{sl.driveId?.title || 'Drive'}</div>
                    <div className="text-sm text-gray-500">
                      {sl.candidates?.length} candidates ranked
                      <span className="mx-2">|</span>
                      by {sl.generatedBy?.name}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-400">
                  <Calendar className="w-3 h-3" />
                  {new Date(sl.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div className="space-y-2">
                {sl.candidates?.slice(0, 5).map((c, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-indigo-600 bg-indigo-100 w-5 h-5 rounded-full flex items-center justify-center">{i + 1}</span>
                      <span className="font-medium text-gray-900">{c.studentId?.name || 'Student'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-indigo-600 font-semibold">{c.score}%</span>
                      {c.missingSkills?.length > 0 && (
                        <span className="text-xs text-gray-400">Missing: {c.missingSkills.join(', ')}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

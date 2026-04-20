import { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Brain, Target, FileText, TrendingUp, Zap, BookOpen, AlertCircle, CheckCircle } from 'lucide-react';

function ScoreRing({ score, size = 120 }) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 70 ? '#22c55e' : score >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e5e7eb" strokeWidth={10} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth={10}
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          className="transition-all duration-1000" />
      </svg>
      <span className="absolute text-2xl font-bold text-gray-900">{score}</span>
    </div>
  );
}

export default function CareerTools() {
  const { user } = useAuthStore();
  const [skillGap, setSkillGap] = useState(null);
  const [resumeScore, setResumeScore] = useState(null);
  const [loadingGap, setLoadingGap] = useState(false);
  const [loadingResume, setLoadingResume] = useState(false);

  const runSkillGap = async () => {
    setLoadingGap(true);
    try {
      const { data } = await api.post(`/students/${user._id}/skill-gap`);
      setSkillGap(data.data);
    } catch {
      toast.error('Failed to analyze skills');
    } finally {
      setLoadingGap(false);
    }
  };

  const runResumeScore = async () => {
    setLoadingResume(true);
    try {
      const { data } = await api.post(`/students/${user._id}/resume-score`);
      setResumeScore(data.data);
    } catch {
      toast.error('Failed to score resume');
    } finally {
      setLoadingResume(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">AI Career Tools</h1>
        <p className="text-sm text-gray-500 mt-1">Powered by Google Gemini — analyze your readiness and improve your profile</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Skill Gap Analysis Card */}
        <GlassCard className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
              <Target className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Skill Gap Analysis</h2>
              <p className="text-xs text-gray-500">Compare your skills vs active job requirements</p>
            </div>
          </div>
          <NeonButton onClick={runSkillGap} disabled={loadingGap} className="w-full">
            {loadingGap ? 'Analyzing...' : 'Analyze My Skills'}
          </NeonButton>
        </GlassCard>

        {/* Resume Confidence Card */}
        <GlassCard className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
              <FileText className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Resume Confidence Score</h2>
              <p className="text-xs text-gray-500">Get a score and actionable improvements</p>
            </div>
          </div>
          <NeonButton onClick={runResumeScore} disabled={loadingResume} className="w-full">
            {loadingResume ? 'Scoring...' : 'Score My Resume'}
          </NeonButton>
        </GlassCard>
      </div>

      {/* Skill Gap Results */}
      {skillGap && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Brain className="w-5 h-5 text-indigo-600" /> Skill Gap Report
          </h2>

          <div className="grid grid-cols-3 gap-4">
            <GlassCard className="p-6 flex flex-col items-center">
              <ScoreRing score={skillGap.readinessScore} />
              <span className="text-sm font-medium text-gray-600 mt-3">Readiness Score</span>
            </GlassCard>

            <GlassCard className="p-6">
              <h3 className="font-semibold text-sm text-green-700 flex items-center gap-1.5 mb-3">
                <CheckCircle className="w-4 h-4" /> Your Strong Skills
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {skillGap.strongSkills.map((s, i) => (
                  <span key={i} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full border border-green-200">{s}</span>
                ))}
                {skillGap.strongSkills.length === 0 && <p className="text-xs text-gray-400">None identified</p>}
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <h3 className="font-semibold text-sm text-amber-700 flex items-center gap-1.5 mb-3">
                <Zap className="w-4 h-4" /> Quick Wins
              </h3>
              <ul className="space-y-1.5">
                {skillGap.quickWins.map((w, i) => (
                  <li key={i} className="text-xs text-gray-700 flex items-start gap-1.5">
                    <span className="text-amber-500 mt-0.5">•</span> {w}
                  </li>
                ))}
              </ul>
            </GlassCard>
          </div>

          <GlassCard className="p-6">
            <h3 className="font-semibold text-sm text-red-700 flex items-center gap-1.5 mb-3">
              <AlertCircle className="w-4 h-4" /> Missing Skills
            </h3>
            <div className="space-y-2">
              {skillGap.missingSkills.map((s, i) => (
                <div key={i} className="flex items-start justify-between p-3 bg-red-50 rounded-lg border border-red-100">
                  <div>
                    <span className="text-sm font-medium text-gray-900">{s.skill}</span>
                    <p className="text-xs text-gray-500 mt-0.5">{s.reason}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    s.importance === 'high' ? 'bg-red-100 text-red-700' :
                    s.importance === 'medium' ? 'bg-amber-100 text-amber-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>{s.importance}</span>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="font-semibold text-sm text-indigo-700 flex items-center gap-1.5 mb-3">
              <BookOpen className="w-4 h-4" /> Recommended Learning Path
            </h3>
            <div className="space-y-2">
              {skillGap.learningPath.map((l, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                  <div>
                    <span className="text-sm font-medium text-gray-900">{l.skill}</span>
                    <p className="text-xs text-gray-500 mt-0.5">{l.resource}</p>
                  </div>
                  <span className="text-xs text-indigo-600 font-medium">{l.timeEstimate}</span>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-4 bg-indigo-50 border-indigo-200">
            <p className="text-sm text-indigo-800">{skillGap.summary}</p>
          </GlassCard>
        </div>
      )}

      {/* Resume Score Results */}
      {resumeScore && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-600" /> Resume Analysis
          </h2>

          <div className="grid grid-cols-3 gap-4">
            <GlassCard className="p-6 flex flex-col items-center">
              <ScoreRing score={resumeScore.confidenceScore} />
              <span className="text-sm font-medium text-gray-600 mt-3">Confidence Score</span>
            </GlassCard>

            <GlassCard className="p-6">
              <h3 className="font-semibold text-sm text-green-700 mb-3">Strengths</h3>
              <ul className="space-y-1.5">
                {resumeScore.strengths.map((s, i) => (
                  <li key={i} className="text-xs text-gray-700 flex items-start gap-1.5">
                    <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 shrink-0" /> {s}
                  </li>
                ))}
              </ul>
            </GlassCard>

            <GlassCard className="p-6">
              <h3 className="font-semibold text-sm text-red-700 mb-3">Weaknesses</h3>
              <ul className="space-y-1.5">
                {resumeScore.weaknesses.map((w, i) => (
                  <li key={i} className="text-xs text-gray-700 flex items-start gap-1.5">
                    <AlertCircle className="w-3 h-3 text-red-500 mt-0.5 shrink-0" /> {w}
                  </li>
                ))}
              </ul>
            </GlassCard>
          </div>

          <GlassCard className="p-6">
            <h3 className="font-semibold text-sm text-indigo-700 mb-3">Improvement Suggestions</h3>
            <div className="space-y-2">
              {resumeScore.improvements.map((imp, i) => (
                <div key={i} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">{imp.area}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      imp.impact === 'high' ? 'bg-green-100 text-green-700' :
                      imp.impact === 'medium' ? 'bg-amber-100 text-amber-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>{imp.impact} impact</span>
                  </div>
                  <p className="text-xs text-gray-600">{imp.suggestion}</p>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-4 bg-green-50 border-green-200">
            <p className="text-sm text-green-800">{resumeScore.overallFeedback}</p>
          </GlassCard>
        </div>
      )}
    </div>
  );
}

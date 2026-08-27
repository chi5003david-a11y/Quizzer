import React from 'react';
import {
  TrendingUp,
  Award,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  BrainCircuit,
  Zap,
  Target,
  ArrowUpRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface LearningProfileViewProps {
  onCreateExam: () => void;
}

export const LearningProfileView: React.FC<LearningProfileViewProps> = ({ onCreateExam }) => {
  const { user, learningProfile, attempts } = useApp();

  const getMasteryColor = (percentage: number) => {
    if (percentage >= 85) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    if (percentage >= 70) return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30';
    if (percentage >= 50) return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
  };

  const getMasteryLabel = (percentage: number) => {
    if (percentage >= 85) return 'Mastered';
    if (percentage >= 70) return 'Proficient';
    if (percentage >= 50) return 'Developing';
    return 'Needs Focus';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Header Profile Hero */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl ring-2 ring-indigo-500/40 bg-slate-800 flex items-center justify-center text-xl font-bold font-serif text-white">
            {user ? user.name.charAt(0) : 'S'}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold font-serif text-white">{user?.name}</h1>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Active Scholar
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{user?.email}</p>
            <div className="text-xs text-slate-300 font-medium mt-2 flex items-center space-x-2">
              <span>Overall Average: <strong className="text-emerald-400">{learningProfile.averageScore}%</strong></span>
              <span>•</span>
              <span>Best Milestone: <strong className="text-indigo-300">{learningProfile.bestScore}%</strong></span>
            </div>
          </div>
        </div>

        <button
          onClick={onCreateExam}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 flex items-center space-x-2 transition-all self-start md:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          <span>Launch Diagnostic Exam</span>
        </button>
      </div>

      {/* Holistic AI Learning Assessment */}
      <div className="bg-gradient-to-r from-indigo-950/40 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 space-y-4">
        <div className="flex items-center space-x-2 text-indigo-400">
          <BrainCircuit className="w-5 h-5" />
          <h2 className="text-base font-bold text-white font-serif tracking-tight">
            AI Pedagogical Evaluation & Learning Trajectory
          </h2>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
          Based on your recent exam submissions, your cognitive retention is strongest in <strong>{learningProfile.strongestTopic}</strong>, demonstrating reliable conceptual application. Your primary growth opportunity lies in <strong>{learningProfile.weakestTopic}</strong>, where synthesizing multi-step mechanisms will accelerate your mastery.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400">Recommended Next Step</span>
            <p className="font-semibold text-indigo-300 mt-1">
              Take an adaptive practice exam on {learningProfile.weakestTopic}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400">Target Difficulty Zone</span>
            <p className="font-semibold text-amber-300 mt-1">
              Transition from Medium to Hard Analysis questions
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400">Review Interval</span>
            <p className="font-semibold text-emerald-300 mt-1">
              Active spaced recall recommended in 48 hours
            </p>
          </div>
        </div>
      </div>

      {/* Topic Mastery Matrix */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-5 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white font-serif tracking-tight">
              Topic Mastery & Retention Matrix
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Continuous cognitive score tracking calculated from all graded assessments
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {learningProfile.topicMastery.map((tm, idx) => {
            const score = tm.avgScore;
            const colorClass = getMasteryColor(score);
            const label = getMasteryLabel(score);

            return (
              <div
                key={idx}
                className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-semibold text-sm text-slate-200">
                    {tm.topic}
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${colorClass}`}
                  >
                    {label}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{tm.attempts} Assessment{tm.attempts === 1 ? '' : 's'} Evaluated</span>
                    <span className="font-bold text-white">{score}%</span>
                  </div>

                  <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        score >= 85
                          ? 'bg-emerald-500'
                          : score >= 70
                          ? 'bg-indigo-500'
                          : score >= 50
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Difficulty Breakdown Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Easy Recall</span>
          <div className="text-2xl font-extrabold text-white font-serif mt-1">92%</div>
          <span className="text-[11px] text-slate-400">Direct factual understanding</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Medium Application</span>
          <div className="text-2xl font-extrabold text-white font-serif mt-1">84%</div>
          <span className="text-[11px] text-slate-400">Relationship comprehension</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Hard Analysis</span>
          <div className="text-2xl font-extrabold text-white font-serif mt-1">73%</div>
          <span className="text-[11px] text-slate-400">Multi-step reasoning</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">Expert Synthesis</span>
          <div className="text-2xl font-extrabold text-white font-serif mt-1">65%</div>
          <span className="text-[11px] text-slate-400">Deep scenario synthesis</span>
        </div>
      </div>
    </div>
  );
};

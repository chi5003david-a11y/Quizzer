import React from 'react';
import {
  Award,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  RotateCcw,
  BookOpen,
  ArrowRight,
  Zap,
  TrendingUp,
  FileText,
  BarChart3,
  Flame,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ExamAttempt } from '../types';

interface ExamResultsViewProps {
  attempt: ExamAttempt;
  onReviewAnswers: () => void;
  onRetake: () => void;
  onDashboard: () => void;
  onPracticeWeakTopics: () => void;
}

export const ExamResultsView: React.FC<ExamResultsViewProps> = ({
  attempt,
  onReviewAnswers,
  onRetake,
  onDashboard,
  onPracticeWeakTopics,
}) => {
  const { isAiGenerating } = useApp();

  const isOutstanding = attempt.scorePercentage >= 90;
  const isPassing = attempt.scorePercentage >= 70;
  const minutesTaken = Math.floor(attempt.timeTakenSeconds / 60);
  const secondsTaken = attempt.timeTakenSeconds % 60;

  // Tier Color Mapping
  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'outstanding':
      case 'excellent':
        return {
          bg: 'from-emerald-950/60 to-slate-900',
          border: 'border-emerald-500/40',
          text: 'text-emerald-400',
          badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        };
      case 'good':
        return {
          bg: 'from-indigo-950/60 to-slate-900',
          border: 'border-indigo-500/40',
          text: 'text-indigo-400',
          badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
        };
      case 'needs_work':
        return {
          bg: 'from-amber-950/60 to-slate-900',
          border: 'border-amber-500/40',
          text: 'text-amber-400',
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        };
      default:
        return {
          bg: 'from-rose-950/60 to-slate-900',
          border: 'border-rose-500/40',
          text: 'text-rose-400',
          badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
        };
    }
  };

  const colors = getTierColor(attempt.performanceTier);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* 1. Hero Performance Score Card */}
      <div
        className={`rounded-2xl bg-gradient-to-b ${colors.bg} border ${colors.border} p-8 sm:p-10 text-center relative overflow-hidden shadow-2xl`}
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border shadow-sm mx-auto"
            style={{ borderColor: 'inherit' }}
          >
            <Award className="w-4 h-4" />
            <span>Assessment Complete</span>
          </div>

          <div>
            <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white tracking-tight">
              {attempt.performanceRemarkTitle}
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-lg mx-auto leading-relaxed">
              {attempt.performanceRemarkBody}
            </p>
          </div>

          {/* Big Score Display */}
          <div className="py-4">
            <div className="flex items-baseline justify-center space-x-2">
              <span className={`text-6xl sm:text-7xl font-extrabold font-serif ${colors.text}`}>
                {attempt.scorePercentage}%
              </span>
            </div>
            <div className="text-sm text-slate-400 font-medium mt-1">
              {attempt.correctAnswers} of {attempt.totalQuestions} Questions Correct
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto pt-4 border-t border-slate-800/80 text-xs">
            <div className="bg-slate-950/60 rounded-xl p-2.5 border border-slate-800">
              <div className="text-slate-400">Time Taken</div>
              <div className="font-bold text-white mt-0.5">
                {minutesTaken > 0 ? `${minutesTaken}m ${secondsTaken}s` : `${secondsTaken}s`}
              </div>
            </div>
            <div className="bg-slate-950/60 rounded-xl p-2.5 border border-slate-800">
              <div className="text-slate-400">Difficulty</div>
              <div className="font-bold text-indigo-300 uppercase mt-0.5">
                {attempt.difficulty}
              </div>
            </div>
            <div className="bg-slate-950/60 rounded-xl p-2.5 border border-slate-800">
              <div className="text-slate-400">Accuracy</div>
              <div className="font-bold text-emerald-300 mt-0.5">
                {((attempt.correctAnswers / attempt.totalQuestions) * 100).toFixed(0)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. AI Pedagogical Insight & Next Step */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-4 shadow-xl">
        <div className="flex items-center space-x-2 text-indigo-400">
          <Sparkles className="w-5 h-5" />
          <h2 className="text-base font-bold text-white font-serif tracking-tight">
            AI Diagnostic Analysis & Recommendations
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-300">
              Cognitive Insight
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              {attempt.aiInsight}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Recommended Next Step
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              {attempt.recommendedNextStep}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Topic Breakdown Analysis */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-5 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white font-serif tracking-tight">
              Topic Mastery Breakdown
            </h2>
          </div>
          <span className="text-xs text-slate-400">
            {attempt.topicBreakdown.length} evaluated topic(s)
          </span>
        </div>

        <div className="space-y-4">
          {attempt.topicBreakdown.map((item, idx) => {
            const isHigh = item.percentage >= 80;
            const isMid = item.percentage >= 60 && item.percentage < 80;

            return (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="font-semibold text-slate-200">{item.topic}</div>
                  <div className="flex items-center space-x-2 font-medium">
                    <span className="text-slate-400">
                      {item.correct} / {item.total}
                    </span>
                    <span
                      className={`font-bold ${
                        isHigh ? 'text-emerald-400' : isMid ? 'text-indigo-300' : 'text-amber-400'
                      }`}
                    >
                      {item.percentage}%
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isHigh
                        ? 'bg-emerald-500'
                        : isMid
                        ? 'bg-indigo-500'
                        : 'bg-gradient-to-r from-amber-500 to-rose-500'
                    }`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Strong vs Weak Tag Lists */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-800 text-xs">
          {attempt.strongTopics.length > 0 && (
            <div className="space-y-1.5">
              <span className="font-semibold text-emerald-400 flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Strong Concepts</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {attempt.strongTopics.map((t, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-[11px]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {attempt.weakTopics.length > 0 && (
            <div className="space-y-1.5">
              <span className="font-semibold text-amber-400 flex items-center space-x-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Needs Reinforcement</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {attempt.weakTopics.map((t, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/30 text-amber-300 text-[11px]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Action Buttons Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <button
            onClick={onDashboard}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all text-center"
          >
            Dashboard
          </button>
          <button
            onClick={onRetake}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all flex items-center justify-center space-x-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retake Exam</span>
          </button>
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto">
          {attempt.weakTopics.length > 0 && (
            <button
              disabled={isAiGenerating}
              onClick={onPracticeWeakTopics}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-bold shadow-md shadow-amber-500/20 transition-all flex items-center justify-center space-x-1.5"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{isAiGenerating ? 'Synthesizing...' : '🎯 Practice Weak Topics'}</span>
            </button>
          )}

          <button
            id="review-answers-btn"
            onClick={onReviewAnswers}
            className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center space-x-1.5"
          >
            <span>Review Answers & Explanations</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  History,
  Clock,
  Award,
  ChevronRight,
  Filter,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ExamAttempt } from '../types';

interface ExamHistoryViewProps {
  onSelectAttempt: (attempt: ExamAttempt) => void;
  onRetake: (attempt: ExamAttempt) => void;
  onPracticeWeak: (attempt: ExamAttempt) => void;
}

export const ExamHistoryView: React.FC<ExamHistoryViewProps> = ({
  onSelectAttempt,
  onRetake,
  onPracticeWeak,
}) => {
  const { attempts, isAiGenerating } = useApp();
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [scoreFilter, setScoreFilter] = useState<string>('all');

  const filteredAttempts = attempts.filter((att) => {
    if (difficultyFilter !== 'all' && att.difficulty !== difficultyFilter) return false;
    if (scoreFilter === 'passed' && att.scorePercentage < 70) return false;
    if (scoreFilter === 'needs_work' && att.scorePercentage >= 70) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif">
          Examination History & Records
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Review past submissions, analyze cognitive progression, and retake diagnostic assessments.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs shadow-md">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="font-semibold text-slate-300">Difficulty:</span>
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="expert">Expert</option>
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <span className="font-semibold text-slate-300">Score Range:</span>
          <select
            value={scoreFilter}
            onChange={(e) => setScoreFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">All Scores</option>
            <option value="passed">Passing (≥ 70%)</option>
            <option value="needs_work">Focus Needed (&lt; 70%)</option>
          </select>
        </div>
      </div>

      {/* History List */}
      {filteredAttempts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center bg-slate-900/30">
          <History className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">No exam records found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Take your first exam from the dashboard or study materials library.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAttempts.map((att) => {
            const isPassed = att.scorePercentage >= 70;
            const minutesTaken = Math.round(att.timeTakenSeconds / 60);

            return (
              <div
                key={att.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 transition-all shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-base text-white group-hover:text-indigo-300 transition-colors">
                      {att.examTitle}
                    </h3>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {att.difficulty}
                    </span>
                    {att.isWeakTopicPractice && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
                        Adaptive Practice
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                    <span className="text-slate-300 truncate max-w-xs">
                      {att.materialTitles.join(', ')}
                    </span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{minutesTaken > 0 ? `${minutesTaken} min` : `${att.timeTakenSeconds}s`}</span>
                    </span>
                    <span>•</span>
                    <span>{new Date(att.submittedAt).toLocaleDateString()}</span>
                  </div>

                  {att.aiInsight && (
                    <p className="text-xs text-slate-400 line-clamp-1 italic">
                      &quot;{att.aiInsight}&quot;
                    </p>
                  )}
                </div>

                {/* Score & Actions */}
                <div className="flex items-center justify-between md:justify-end space-x-5 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-800">
                  <div className="text-right">
                    <div
                      className={`text-2xl font-extrabold font-serif ${
                        isPassed ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {att.scorePercentage}%
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {att.correctAnswers} / {att.totalQuestions} ({att.performanceRemarkTitle})
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {att.weakTopics && att.weakTopics.length > 0 && (
                      <button
                        disabled={isAiGenerating}
                        onClick={() => onPracticeWeak(att)}
                        title="Practice Weak Topics"
                        className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-semibold border border-amber-500/30 transition-all flex items-center space-x-1"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span className="hidden lg:inline">Practice Weak</span>
                      </button>
                    )}
                    <button
                      onClick={() => onSelectAttempt(att)}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all flex items-center space-x-1"
                    >
                      <span>Review</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

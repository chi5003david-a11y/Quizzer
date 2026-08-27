import React from 'react';
import {
  Upload,
  PlusCircle,
  FileText,
  TrendingUp,
  Award,
  Clock,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  BookOpen,
  ChevronRight,
  Flame,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ExamAttempt } from '../types';

interface DashboardViewProps {
  onNavigate: (tab: string, extraId?: string) => void;
  onOpenUpload: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, onOpenUpload }) => {
  const { user, materials, attempts, learningProfile, setActiveAttempt, generateWeakTopicExam, isAiGenerating } = useApp();

  const recentAttempts = attempts.slice(0, 4);
  const latestAttempt = attempts[0];

  const handleReviewAttempt = (attempt: ExamAttempt) => {
    setActiveAttempt(attempt);
    onNavigate('results');
  };

  const handlePracticeWeak = async (attempt: ExamAttempt) => {
    const newExam = await generateWeakTopicExam(attempt);
    if (newExam) {
      onNavigate('active-exam');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* 1. Welcome Header Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/80 to-slate-900 border border-slate-800 p-6 sm:p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Learning & Knowledge Assessment</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight font-serif text-white">
              Welcome back, {user ? user.name.split(' ')[0] : 'Scholar'}.
            </h1>
            <p className="text-slate-300 text-base max-w-2xl font-normal leading-relaxed">
              Ready to test what you know? Upload your lecture notes, PDFs, or scanned notebooks to generate personalized, Bloom&apos;s-aligned examinations.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              id="dashboard-upload-btn"
              onClick={onOpenUpload}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700/90 text-white text-sm font-medium border border-slate-700 shadow-sm transition-all"
            >
              <Upload className="w-4 h-4 text-indigo-400" />
              <span>Upload Material</span>
            </button>
            <button
              id="dashboard-create-exam-btn"
              onClick={() => onNavigate('create-exam')}
              className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02]"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create New Exam</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Key Pedagogical Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Total Exams */}
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Exams Taken</span>
            <FileText className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white">{learningProfile.totalExamsTaken}</div>
          <span className="text-[11px] text-slate-400">Total assessments</span>
        </div>

        {/* Average Score */}
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Avg Score</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white">{learningProfile.averageScore}%</div>
          <span className="text-[11px] text-emerald-400 font-medium">Across all topics</span>
        </div>

        {/* Best Score */}
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Best Score</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white">{learningProfile.bestScore}%</div>
          <span className="text-[11px] text-amber-400 font-medium">Peak achievement</span>
        </div>

        {/* Study Materials */}
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Materials</span>
            <BookOpen className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-white">{materials.length}</div>
          <span className="text-[11px] text-slate-400">PDFs & Notes active</span>
        </div>

        {/* Strongest Topic */}
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-4 shadow-sm col-span-1">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium uppercase tracking-wider">Strong Area</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-sm font-bold text-emerald-300 truncate" title={learningProfile.strongestTopic}>
            {learningProfile.strongestTopic}
          </div>
          <span className="text-[11px] text-slate-400">Highest retention</span>
        </div>

        {/* Weakest Topic */}
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-4 shadow-sm col-span-1">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium uppercase tracking-wider">Focus Area</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-sm font-bold text-amber-300 truncate" title={learningProfile.weakestTopic}>
            {learningProfile.weakestTopic}
          </div>
          <span className="text-[11px] text-slate-400">Recommended review</span>
        </div>
      </div>

      {/* 3. Quick Action Banners & Adaptive Recommendation */}
      {latestAttempt && latestAttempt.weakTopics && latestAttempt.weakTopics.length > 0 && (
        <div className="rounded-xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/30 p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold uppercase tracking-wide text-amber-400">
                  Targeted Reinforcement Available
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 font-medium">
                  Weak Topics: {latestAttempt.weakTopics.join(', ')}
                </span>
              </div>
              <p className="text-sm text-slate-300 mt-1">
                {latestAttempt.aiInsight ||
                  'Reinforce your weak spots before your next milestone exam.'}
              </p>
            </div>
          </div>
          <button
            disabled={isAiGenerating}
            onClick={() => handlePracticeWeak(latestAttempt)}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs shrink-0 shadow-md shadow-amber-500/20 transition-all flex items-center space-x-1.5 disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAiGenerating ? 'Generating Adaptive Exam...' : 'Practice Weak Topics Now'}</span>
          </button>
        </div>
      )}

      {/* 4. Main Two-Column Layout: Materials & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Recent Exams Activity */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight font-serif">
                Recent Examination Activity
              </h2>
              <p className="text-xs text-slate-400">
                Detailed breakdowns of your most recent assessment attempts
              </p>
            </div>
            <button
              onClick={() => onNavigate('history')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center space-x-1 transition-colors"
            >
              <span>View all history</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentAttempts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 p-8 text-center bg-slate-900/40">
              <FileText className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-slate-300">No exams taken yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto mb-4">
                Upload your study materials or choose an existing document to generate your first custom exam.
              </p>
              <button
                onClick={() => onNavigate('create-exam')}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-all"
              >
                Create Your First Exam
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentAttempts.map((att) => {
                const isPassed = att.scorePercentage >= 70;
                const minutesTaken = Math.round(att.timeTakenSeconds / 60);

                return (
                  <div
                    key={att.id}
                    className="group bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4.5 transition-all shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-white group-hover:text-indigo-300 transition-colors truncate">
                          {att.examTitle}
                        </span>
                        {att.isWeakTopicPractice && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
                            Adaptive Weak Practice
                          </span>
                        )}
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          {att.difficulty}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-slate-400">
                        <span className="truncate max-w-xs">{att.materialTitles.join(', ')}</span>
                        <span>•</span>
                        <span className="flex items-center space-x-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{minutesTaken > 0 ? `${minutesTaken} min` : `${att.timeTakenSeconds}s`}</span>
                        </span>
                        <span>•</span>
                        <span>{new Date(att.submittedAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end space-x-4 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800">
                      <div className="text-right">
                        <div className="flex items-baseline space-x-1">
                          <span
                            className={`text-xl font-extrabold ${
                              isPassed ? 'text-emerald-400' : 'text-amber-400'
                            }`}
                          >
                            {att.scorePercentage}%
                          </span>
                          <span className="text-xs text-slate-400 font-medium">
                            ({att.correctAnswers}/{att.totalQuestions})
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 block font-medium">
                          {att.performanceRemarkTitle}
                        </span>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleReviewAttempt(att)}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white text-xs font-semibold border border-slate-700 hover:border-indigo-500 transition-all flex items-center space-x-1"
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

        {/* Right 1 Col: Study Materials Library Preview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight font-serif">
                Uploaded Materials
              </h2>
              <p className="text-xs text-slate-400">
                {materials.length} learning document{materials.length !== 1 ? 's' : ''} analyzed
              </p>
            </div>
            <button
              onClick={() => onNavigate('materials')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center space-x-1 transition-colors"
            >
              <span>Manage all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {materials.map((mat) => (
              <div
                key={mat.id}
                onClick={() => onNavigate('material-detail', mat.id)}
                className="group cursor-pointer bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition-all shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-slate-200 group-hover:text-indigo-300 transition-colors truncate">
                      {mat.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1 font-normal leading-relaxed">
                      {mat.summary}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 shrink-0">
                    {mat.fileType}
                  </span>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <span>{mat.stats.topicCount} Topics • {mat.stats.subtopicCount} Subtopics</span>
                  <span className="text-indigo-400 font-medium group-hover:translate-x-0.5 transition-transform inline-flex items-center">
                    Explore <ChevronRight className="w-3 h-3 ml-0.5" />
                  </span>
                </div>
              </div>
            ))}

            <button
              onClick={onOpenUpload}
              className="w-full py-3 rounded-xl border border-dashed border-slate-700 hover:border-indigo-500 hover:bg-indigo-950/20 text-slate-300 hover:text-indigo-300 text-xs font-semibold transition-all flex items-center justify-center space-x-2"
            >
              <Upload className="w-4 h-4" />
              <span>Upload New PDF / Notes</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

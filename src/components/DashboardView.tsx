import React, { useState } from 'react';
import {
  Upload,
  PlusCircle,
  FileText,
  Clock,
  ArrowRight,
  ChevronRight,
  Zap,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ExamAttempt, LEARNER_CATEGORY_LABELS } from '../types';
import { Button, Card } from './ui/DesignPrimitives';

interface DashboardViewProps {
  onNavigate: (tab: string, extraId?: string) => void;
  onOpenUpload: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, onOpenUpload }) => {
  const {
    userProfile,
    materials,
    attempts,
    learningProfile,
    setActiveAttempt,
    generateWeakTopicExam,
    loadSampleStudyKit,
    isAiGenerating,
  } = useApp();

  const [loadingSamples, setLoadingSamples] = useState(false);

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

  const handleLoadSamples = async () => {
    setLoadingSamples(true);
    try {
      await loadSampleStudyKit();
    } finally {
      setLoadingSamples(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* 1. Primary Academic Header Card */}
      <Card padding="lg" className="bg-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold text-[#7655D9]">
              {userProfile ? LEARNER_CATEGORY_LABELS[userProfile.learnerCategory] : 'Learner Workspace'}
              {userProfile?.institution ? ` · ${userProfile.institution}` : ''}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#17152A]">
              Welcome back, {userProfile?.firstName || 'Scholar'}.
            </h1>
            <p className="text-sm text-[#77758A] leading-relaxed">
              Upload your lecture notes, PDFs, or scanned notebooks to index concepts and generate grounded adaptive examinations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button id="dashboard-upload-btn" variant="outline" onClick={onOpenUpload}>
              <Upload className="w-4 h-4 text-[#7655D9]" />
              <span>Upload Material</span>
            </Button>
            <Button
              id="dashboard-create-exam-btn"
              variant="primary"
              onClick={() => onNavigate('create-exam')}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create New Exam</span>
            </Button>
          </div>
        </div>
      </Card>

      {/* 2. KPI Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card padding="sm">
          <div className="text-xs font-medium text-[#77758A]">Exams Taken</div>
          <div className="text-2xl font-bold text-[#17152A] font-mono tabular-nums mt-1">
            {learningProfile.totalExamsTaken}
          </div>
          <div className="text-xs text-[#77758A] mt-0.5">Total attempts</div>
        </Card>

        <Card padding="sm">
          <div className="text-xs font-medium text-[#77758A]">Average Score</div>
          <div className="text-2xl font-bold text-[#35216B] font-mono tabular-nums mt-1">
            {learningProfile.averageScore}%
          </div>
          <div className="text-xs text-[#77758A] mt-0.5">Across topics</div>
        </Card>

        <Card padding="sm">
          <div className="text-xs font-medium text-[#77758A]">Best Score</div>
          <div className="text-2xl font-bold text-[#7655D9] font-mono tabular-nums mt-1">
            {learningProfile.bestScore}%
          </div>
          <div className="text-xs text-[#77758A] mt-0.5">Peak result</div>
        </Card>

        <Card padding="sm">
          <div className="text-xs font-medium text-[#77758A]">Materials</div>
          <div className="text-2xl font-bold text-[#17152A] font-mono tabular-nums mt-1">
            {materials.length}
          </div>
          <div className="text-xs text-[#77758A] mt-0.5">Indexed guides</div>
        </Card>

        <Card padding="sm">
          <div className="text-xs font-medium text-[#77758A]">Strong Area</div>
          <div
            className="text-sm font-bold text-[#059669] truncate mt-2"
            title={learningProfile.strongestTopic}
          >
            {learningProfile.strongestTopic}
          </div>
          <div className="text-xs text-[#77758A] mt-1">Highest retention</div>
        </Card>

        <Card padding="sm">
          <div className="text-xs font-medium text-[#77758A]">Focus Area</div>
          <div
            className="text-sm font-bold text-[#B45309] truncate mt-2"
            title={learningProfile.weakestTopic}
          >
            {learningProfile.weakestTopic}
          </div>
          <div className="text-xs text-[#77758A] mt-1">Recommended review</div>
        </Card>
      </div>

      {/* 3. Adaptive Weak-Topic Banner (Only when relevant) */}
      {latestAttempt && latestAttempt.weakTopics && latestAttempt.weakTopics.length > 0 && (
        <Card padding="md" className="bg-[#FFFBEB] border-[#FDE68A]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#F4C84A]/30 text-[#17152A] flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#92400E]">
                  Targeted Reinforcement · {latestAttempt.weakTopics.join(', ')}
                </div>
                <p className="text-sm text-[#17152A]">
                  {latestAttempt.aiInsight ||
                    'Reinforce your weak areas before your next milestone assessment.'}
                </p>
              </div>
            </div>

            <Button
              variant="accent"
              size="sm"
              loading={isAiGenerating}
              onClick={() => handlePracticeWeak(latestAttempt)}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isAiGenerating ? 'Preparing...' : 'Practice Weak Topics'}</span>
            </Button>
          </div>
        </Card>
      )}

      {/* 4. Two-Column Overview: Recent Exams + Study Materials */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Recent Exam Activity */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#17152A]">Recent Examination Activity</h2>
              <p className="text-xs text-[#77758A]">
                Performance summaries from your most recent submissions
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-semibold text-[#7655D9] hover:text-[#35216B] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentAttempts.length === 0 ? (
            <Card padding="lg" className="text-center border-dashed">
              <FileText className="w-9 h-9 text-[#77758A] mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-[#17152A]">No exams taken yet</h3>
              <p className="text-xs text-[#77758A] mt-1 max-w-sm mx-auto mb-4">
                Upload study materials or load our sample study kit to run your first grounded examination.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <Button variant="primary" size="sm" onClick={() => onNavigate('create-exam')}>
                  Create Exam
                </Button>
                {materials.length === 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    loading={loadingSamples}
                    onClick={handleLoadSamples}
                  >
                    Load Sample Study Kit
                  </Button>
                )}
              </div>
            </Card>
          ) : (
            <div className="space-y-3">
              {recentAttempts.map((att) => {
                const isPassed = att.scorePercentage >= 70;
                const minutesTaken = Math.round(att.timeTakenSeconds / 60);

                return (
                  <Card
                    key={att.id}
                    padding="sm"
                    className="hover:border-[#CFCBE4] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[#17152A] truncate">
                        {att.examTitle}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#77758A]">
                        <span className="truncate max-w-xs">{att.materialTitles.join(', ')}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{att.difficulty}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3 h-3" />
                          {minutesTaken > 0 ? `${minutesTaken}m` : `${att.timeTakenSeconds}s`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {new Date(att.submittedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-[#E5E3F1]">
                      <div className="text-right tabular-nums">
                        <div
                          className={`text-lg font-bold font-mono ${
                            isPassed ? 'text-[#059669]' : 'text-[#B45309]'
                          }`}
                        >
                          {att.scorePercentage}%
                        </div>
                        <div className="text-[11px] text-[#77758A]">
                          {att.correctAnswers}/{att.totalQuestions} · {att.performanceRemarkTitle}
                        </div>
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReviewAttempt(att)}
                      >
                        <span>Review</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Study Materials Preview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#17152A]">Study Materials</h2>
              <p className="text-xs text-[#77758A]">
                {materials.length} document{materials.length !== 1 ? 's' : ''} indexed
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('materials')}
              className="text-xs font-semibold text-[#7655D9] hover:text-[#35216B] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Manage all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {materials.length === 0 ? (
              <Card padding="md" className="text-center border-dashed space-y-3">
                <p className="text-xs text-[#77758A]">
                  Your personal library is empty. Upload lecture notes or try our sample kit.
                </p>
                <div className="flex flex-col gap-2">
                  <Button variant="primary" size="sm" onClick={onOpenUpload}>
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Study Material</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    loading={loadingSamples}
                    onClick={handleLoadSamples}
                  >
                    Load Sample Study Kit
                  </Button>
                </div>
              </Card>
            ) : (
              materials.slice(0, 4).map((mat) => (
                <Card
                  key={mat.id}
                  padding="sm"
                  onClick={() => onNavigate('material-detail', mat.id)}
                  className="cursor-pointer hover:border-[#7655D9] transition-colors space-y-2.5"
                >
                  <div className="space-y-1">
                    <div className="text-xs text-[#7655D9] font-semibold uppercase tracking-wide">
                      {mat.fileType}
                    </div>
                    <h3 className="text-sm font-semibold text-[#17152A] truncate">{mat.title}</h3>
                    <p className="text-xs text-[#77758A] line-clamp-2 leading-relaxed">
                      {mat.summary}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#E5E3F1] flex items-center justify-between text-xs text-[#77758A] tabular-nums">
                    <span>
                      {mat.stats.topicCount} Topics · {mat.stats.subtopicCount} Subtopics
                    </span>
                    <span className="font-semibold text-[#35216B] inline-flex items-center">
                      Open <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                    </span>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

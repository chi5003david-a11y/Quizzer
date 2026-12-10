import React from 'react';
import {
  Award,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
  Zap,
  BarChart3,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ExamAttempt } from '../types';
import { Button, Card } from './ui/DesignPrimitives';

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

  const minutesTaken = Math.floor(attempt.timeTakenSeconds / 60);
  const secondsTaken = attempt.timeTakenSeconds % 60;
  const isPassing = attempt.scorePercentage >= 70;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* 1. Score Summary Card */}
      <Card padding="lg" className="text-center space-y-6">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7655D9]">
          <Award className="w-4 h-4" />
          <span>Assessment Complete</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#17152A] tracking-tight">
            {attempt.performanceRemarkTitle}
          </h1>
          <p className="text-sm text-[#77758A] max-w-lg mx-auto leading-relaxed">
            {attempt.performanceRemarkBody}
          </p>
        </div>

        <div className="py-2 tabular-nums">
          <div
            className={`text-5xl sm:text-6xl font-extrabold font-mono ${
              isPassing ? 'text-[#059669]' : 'text-[#B45309]'
            }`}
          >
            {attempt.scorePercentage}%
          </div>
          <div className="text-sm text-[#77758A] mt-1">
            {attempt.correctAnswers} of {attempt.totalQuestions} Questions Correct
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 max-w-md mx-auto pt-5 border-t border-[#E5E3F1] text-xs tabular-nums">
          <div>
            <div className="text-[#77758A]">Time Taken</div>
            <div className="font-mono font-bold text-[#17152A] mt-0.5">
              {minutesTaken > 0 ? `${minutesTaken}m ${secondsTaken}s` : `${secondsTaken}s`}
            </div>
          </div>
          <div>
            <div className="text-[#77758A]">Difficulty</div>
            <div className="font-bold text-[#35216B] uppercase mt-0.5">{attempt.difficulty}</div>
          </div>
          <div>
            <div className="text-[#77758A]">Accuracy</div>
            <div className="font-mono font-bold text-[#059669] mt-0.5">
              {Math.round((attempt.correctAnswers / attempt.totalQuestions) * 100)}%
            </div>
          </div>
        </div>
      </Card>

      {/* 2. Diagnostic Insight */}
      <Card padding="md" className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#7655D9]" />
          <h2 className="text-base font-bold text-[#17152A]">Diagnostic Analysis</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-[#F7F7FC] border border-[#E5E3F1] space-y-1">
            <div className="font-bold text-[#35216B]">Cognitive Insight</div>
            <p className="text-[#17152A] leading-relaxed">{attempt.aiInsight}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#F7F7FC] border border-[#E5E3F1] space-y-1">
            <div className="font-bold text-[#7655D9]">Recommended Next Step</div>
            <p className="text-[#17152A] leading-relaxed">{attempt.recommendedNextStep}</p>
          </div>
        </div>
      </Card>

      {/* 3. Topic Breakdown */}
      <Card padding="md" className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#27B9D6]" />
            <h2 className="text-base font-bold text-[#17152A]">Topic Mastery Breakdown</h2>
          </div>
          <span className="text-xs text-[#77758A] tabular-nums">
            {attempt.topicBreakdown.length} topic(s)
          </span>
        </div>

        <div className="space-y-4">
          {attempt.topicBreakdown.map((item, idx) => {
            const isHigh = item.percentage >= 80;
            const isMid = item.percentage >= 60 && item.percentage < 80;

            return (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="font-semibold text-[#17152A]">{item.topic}</span>
                  <span className="font-mono text-[#77758A]">
                    {item.correct}/{item.total} ·{' '}
                    <strong
                      className={
                        isHigh ? 'text-[#059669]' : isMid ? 'text-[#7655D9]' : 'text-[#B45309]'
                      }
                    >
                      {item.percentage}%
                    </strong>
                  </span>
                </div>

                <div className="w-full bg-[#EFEFFB] rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isHigh ? 'bg-[#059669]' : isMid ? 'bg-[#7655D9]' : 'bg-[#F4C84A]'
                    }`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {(attempt.strongTopics.length > 0 || attempt.weakTopics.length > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E5E3F1] text-xs">
            {attempt.strongTopics.length > 0 && (
              <div className="space-y-1">
                <div className="font-semibold text-[#059669] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Strong Concepts</span>
                </div>
                <p className="text-[#77758A]">{attempt.strongTopics.join(' · ')}</p>
              </div>
            )}
            {attempt.weakTopics.length > 0 && (
              <div className="space-y-1">
                <div className="font-semibold text-[#B45309] inline-flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Needs Reinforcement</span>
                </div>
                <p className="text-[#77758A]">{attempt.weakTopics.join(' · ')}</p>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* 4. Action Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <Button variant="outline" onClick={onDashboard}>
            Overview
          </Button>
          <Button variant="outline" onClick={onRetake}>
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retake Exam</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
          {attempt.weakTopics.length > 0 && (
            <Button
              variant="accent"
              loading={isAiGenerating}
              onClick={onPracticeWeakTopics}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{isAiGenerating ? 'Generating...' : 'Practice Weak Topics'}</span>
            </Button>
          )}
          <Button id="review-answers-btn" variant="primary" onClick={onReviewAnswers}>
            <span>Review Explanations</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

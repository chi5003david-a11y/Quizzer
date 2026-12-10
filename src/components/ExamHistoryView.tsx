import React, { useState } from 'react';
import { History, Clock, ChevronRight, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ExamAttempt } from '../types';
import { Button, Card, inputBaseClass } from './ui/DesignPrimitives';

interface ExamHistoryViewProps {
  onSelectAttempt: (attempt: ExamAttempt) => void;
  onRetake: (attempt: ExamAttempt) => void;
  onPracticeWeak: (attempt: ExamAttempt) => void;
}

export const ExamHistoryView: React.FC<ExamHistoryViewProps> = ({
  onSelectAttempt,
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
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#17152A]">
          Examination History
        </h1>
        <p className="text-sm text-[#77758A] mt-0.5">
          Review past submissions, inspect topic breakdowns, and reinforce weak areas.
        </p>
      </div>

      <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-[#17152A]">Difficulty:</span>
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className={`${inputBaseClass} py-1.5 w-auto text-xs`}
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="expert">Expert</option>
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-[#17152A]">Score Range:</span>
          <select
            value={scoreFilter}
            onChange={(e) => setScoreFilter(e.target.value)}
            className={`${inputBaseClass} py-1.5 w-auto text-xs`}
          >
            <option value="all">All Scores</option>
            <option value="passed">Passing (≥ 70%)</option>
            <option value="needs_work">Focus Needed (&lt; 70%)</option>
          </select>
        </div>
      </Card>

      {filteredAttempts.length === 0 ? (
        <Card padding="lg" className="text-center border-dashed space-y-2">
          <History className="w-10 h-10 text-[#77758A] mx-auto" />
          <h3 className="text-base font-semibold text-[#17152A]">No exam records found</h3>
          <p className="text-xs text-[#77758A] max-w-sm mx-auto">
            Take an examination from the overview or study materials library to record your results here.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredAttempts.map((att) => {
            const isPassed = att.scorePercentage >= 70;
            const minutesTaken = Math.round(att.timeTakenSeconds / 60);

            return (
              <Card
                key={att.id}
                padding="md"
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#CFCBE4] transition-colors"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-base text-[#17152A]">{att.examTitle}</h3>
                    {att.isWeakTopicPractice && (
                      <span className="text-xs font-medium text-[#7655D9]">
                        · Adaptive Practice
                      </span>
                    )}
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

                  {att.aiInsight && (
                    <p className="text-xs text-[#77758A] line-clamp-1">{att.aiInsight}</p>
                  )}
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-[#E5E3F1]">
                  <div className="text-right tabular-nums">
                    <div
                      className={`text-xl font-bold font-mono ${
                        isPassed ? 'text-[#059669]' : 'text-[#B45309]'
                      }`}
                    >
                      {att.scorePercentage}%
                    </div>
                    <div className="text-xs text-[#77758A]">
                      {att.correctAnswers}/{att.totalQuestions} · {att.performanceRemarkTitle}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {att.weakTopics && att.weakTopics.length > 0 && (
                      <Button
                        variant="accent"
                        size="sm"
                        disabled={isAiGenerating}
                        onClick={() => onPracticeWeak(att)}
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span className="hidden lg:inline">Practice Weak</span>
                      </Button>
                    )}
                    <Button variant="primary" size="sm" onClick={() => onSelectAttempt(att)}>
                      <span>Review</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

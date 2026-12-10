import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Sparkles,
  Bookmark,
  Layers,
} from 'lucide-react';
import { ExamAttempt } from '../types';
import { Button, Card, inputBaseClass } from './ui/DesignPrimitives';

interface QuestionReviewViewProps {
  attempt: ExamAttempt;
  onBack: () => void;
}

export const QuestionReviewView: React.FC<QuestionReviewViewProps> = ({ attempt, onBack }) => {
  const [filterMode, setFilterMode] = useState<'all' | 'incorrect' | 'correct'>('all');
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>('all');

  const allReviews = attempt.reviews || [];

  const filteredReviews = allReviews.filter((rev) => {
    if (filterMode === 'incorrect' && rev.isCorrect) return false;
    if (filterMode === 'correct' && !rev.isCorrect) return false;
    if (selectedTopicFilter !== 'all' && rev.topic !== selectedTopicFilter) return false;
    return true;
  });

  const availableTopics = Array.from(new Set(allReviews.map((r) => r.topic)));
  const correctCount = allReviews.filter((r) => r.isCorrect).length;
  const incorrectCount = allReviews.length - correctCount;

  const formatChoiceValue = (val: string | number, options?: string[]) => {
    if (options && (String(val) === '0' || String(val) === '1' || String(val) === '2' || String(val) === '3')) {
      return options[Number(val)] ?? String(val);
    }
    return String(val || '(Left blank)');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#77758A] hover:text-[#35216B]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Results</span>
        </button>
        <span className="text-xs text-[#77758A] truncate">{attempt.examTitle}</span>
      </div>

      {/* Header */}
      <Card padding="md" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#17152A]">Question Explanations &amp; Grounding</h1>
          <p className="text-xs text-[#77758A] mt-0.5">
            Review answers, misconception notes, and exact source excerpts.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold tabular-nums shrink-0">
          <span className="inline-flex items-center gap-1.5 text-[#059669]">
            <CheckCircle2 className="w-4 h-4" />
            {correctCount} Correct
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#DC2626]">
            <XCircle className="w-4 h-4" />
            {incorrectCount} Incorrect
          </span>
        </div>
      </Card>

      {/* Filter Controls */}
      <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#F7F7FC] rounded-lg border border-[#E5E3F1]">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              filterMode === 'all' ? 'bg-white text-[#17152A] shadow-xs' : 'text-[#77758A]'
            }`}
          >
            All ({allReviews.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('incorrect')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              filterMode === 'incorrect' ? 'bg-white text-[#DC2626] shadow-xs' : 'text-[#77758A]'
            }`}
          >
            Incorrect ({incorrectCount})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('correct')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              filterMode === 'correct' ? 'bg-white text-[#059669] shadow-xs' : 'text-[#77758A]'
            }`}
          >
            Correct ({correctCount})
          </button>
        </div>

        {availableTopics.length > 1 && (
          <select
            value={selectedTopicFilter}
            onChange={(e) => setSelectedTopicFilter(e.target.value)}
            aria-label="Filter by topic"
            className={`${inputBaseClass} w-auto py-1.5 text-xs`}
          >
            <option value="all">All Topics</option>
            {availableTopics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        )}
      </Card>

      {/* Review List */}
      <div className="space-y-4">
        {filteredReviews.length === 0 ? (
          <Card padding="md" className="text-center text-xs text-[#77758A]">
            No questions match your current filter.
          </Card>
        ) : (
          filteredReviews.map((rev, idx) => {
            const isCorrect = rev.isCorrect;

            return (
              <Card key={rev.questionId || idx} padding="md" className="space-y-4">
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E5E3F1]">
                  <div className="text-xs text-[#77758A]">
                    <span className="font-mono font-bold text-[#35216B]">Question {idx + 1}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{rev.topic}</span>
                    {rev.subtopic && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>{rev.subtopic}</span>
                      </>
                    )}
                  </div>

                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] shrink-0">
                      <XCircle className="w-4 h-4" />
                      Incorrect
                    </span>
                  )}
                </div>

                <div className="font-semibold text-base text-[#17152A] leading-relaxed">
                  {rev.question}
                </div>

                {rev.options && rev.options.length > 0 && (
                  <div className="space-y-1.5">
                    {rev.options.map((opt, optIdx) => {
                      const letter = String.fromCharCode(65 + optIdx);
                      const isStudentChosen =
                        String(rev.studentAnswer) === String(optIdx) || rev.studentAnswer === opt;
                      const isCorrectChoice =
                        String(rev.correctAnswer) === String(optIdx) || rev.correctAnswer === opt;

                      return (
                        <div
                          key={optIdx}
                          className={`p-2.5 rounded-lg text-xs flex items-center justify-between border ${
                            isCorrectChoice
                              ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                              : isStudentChosen && !isCorrectChoice
                              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                              : 'bg-[#F7F7FC] border-[#E5E3F1] text-[#77758A]'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold">{letter}.</span>
                            <span>{opt}</span>
                          </div>
                          {isCorrectChoice && (
                            <span className="font-semibold text-[#059669]">Correct</span>
                          )}
                          {isStudentChosen && !isCorrectChoice && (
                            <span className="font-semibold text-[#DC2626]">Your Choice</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div
                    className={`p-3.5 rounded-xl border space-y-1 ${
                      isCorrect
                        ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                        : 'bg-[#FEF2F2] border-[#FECACA]'
                    }`}
                  >
                    <div className="font-semibold text-[#77758A]">Your Answer</div>
                    <div className="font-medium text-[#17152A]">
                      {formatChoiceValue(rev.studentAnswer, rev.options)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F7F7FC] border border-[#E5E3F1] space-y-1">
                    <div className="font-semibold text-[#059669]">Correct Answer</div>
                    <div className="font-medium text-[#17152A]">
                      {formatChoiceValue(rev.correctAnswer, rev.options)}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  {!isCorrect && (
                    <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] space-y-1">
                      <div className="font-bold text-[#991B1B]">Misconception Diagnosis</div>
                      <p className="text-[#17152A] leading-relaxed">
                        {rev.misconception ||
                          'The selected response confuses the core mechanism with a secondary effect.'}
                      </p>
                    </div>
                  )}

                  <div className="p-3.5 rounded-xl bg-[#F2EFFB] border border-[#DCD4F7] space-y-1">
                    <div className="font-bold text-[#35216B] inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#7655D9]" />
                      <span>{isCorrect ? 'Explanation' : 'What to Understand Instead'}</span>
                    </div>
                    <p className="text-[#17152A] leading-relaxed">
                      {rev.correctConcept || rev.explanation}
                    </p>
                  </div>

                  {rev.sourceGrounding && (
                    <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] space-y-1.5">
                      <div className="font-bold text-[#92400E] flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5" />
                          Grounded Source Excerpt
                        </span>
                        {rev.sourceGrounding.sourceReference && (
                          <span className="font-normal text-[#92400E]">
                            {rev.sourceGrounding.sourceReference}
                          </span>
                        )}
                      </div>
                      <p className="text-[#17152A] italic bg-white p-2.5 rounded-lg border border-[#FDE68A]">
                        &ldquo;{rev.sourceGrounding.supportingText || rev.sourceGrounding.exactFactOrQuote}&rdquo;
                      </p>
                    </div>
                  )}

                  {rev.conceptTested && (
                    <div className="text-xs text-[#77758A] inline-flex items-center gap-1.5 pt-1">
                      <Bookmark className="w-3.5 h-3.5 text-[#7655D9]" />
                      <span>Concept Tested:</span>
                      <span className="font-semibold text-[#17152A]">{rev.conceptTested}</span>
                    </div>
                  )}
                </div>
              </Card>
            );
          })
        )}
      </div>

      <div className="flex justify-center pt-2">
        <Button variant="outline" onClick={onBack}>
          Return to Exam Results
        </Button>
      </div>
    </div>
  );
};

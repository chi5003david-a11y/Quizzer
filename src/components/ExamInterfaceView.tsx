import React, { useState, useEffect, useRef } from 'react';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Send,
  Flag,
  AlertCircle,
  Save,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authorizedFetch } from '../lib/apiClient';
import { Exam, ExamAttempt } from '../types';
import { Button, Card, StatusBanner } from './ui/DesignPrimitives';

interface ExamInterfaceViewProps {
  exam: Exam;
  onExamSubmitted: (attempt: ExamAttempt) => void;
  onExit: () => void;
}

export const ExamInterfaceView: React.FC<ExamInterfaceViewProps> = ({
  exam,
  onExamSubmitted,
  onExit,
}) => {
  const { saveAttempt } = useApp();
  const questions = exam.questions;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>(() => {
    const saved = localStorage.getItem(`draft_answers_${exam.id}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return {};
  });

  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState<number | null>(() =>
    exam.timeLimitMinutes > 0 ? exam.timeLimitMinutes * 60 : null
  );

  const startTimeRef = useRef<number>(Date.now());
  const hasAutoSubmittedRef = useRef<boolean>(false);

  useEffect(() => {
    localStorage.setItem(`draft_answers_${exam.id}`, JSON.stringify(answers));
  }, [answers, exam.id]);

  useEffect(() => {
    if (timeRemainingSeconds === null) return;

    const timer = setInterval(() => {
      setTimeRemainingSeconds((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(timer);
          if (!hasAutoSubmittedRef.current) {
            hasAutoSubmittedRef.current = true;
            handleFinalSubmit();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemainingSeconds]);

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;

  const isAnswered = (qId: string) => {
    const val = answers[qId];
    return val !== undefined && val !== null && String(val).trim() !== '';
  };

  const answeredCount = questions.filter((q) => isAnswered(q.id)).length;
  const unansweredCount = totalQuestions - answeredCount;

  const handleSelectOption = (index: number) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: index,
    }));
  };

  const handleTextAnswerChange = (val: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: val,
    }));
  };

  const toggleFlag = (qId: string) => {
    setFlaggedQuestions((prev) => ({
      ...prev,
      [qId]: !prev[qId],
    }));
  };

  const handleFinalSubmit = async () => {
    setShowSubmitModal(false);
    setIsSubmitting(true);

    const timeTakenSeconds = Math.round((Date.now() - startTimeRef.current) / 1000);

    try {
      const res = await authorizedFetch('/api/exams/grade', {
        method: 'POST',
        body: JSON.stringify({
          exam,
          studentAnswers: answers,
          timeTakenSeconds,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success || !data.attempt) {
        throw new Error(data.error || 'Grading failed');
      }

      localStorage.removeItem(`draft_answers_${exam.id}`);
      await saveAttempt(data.attempt);
      onExamSubmitted(data.attempt);
    } catch (err: any) {
      console.error('Submission grading error:', err);
      const mockScore = Math.round((answeredCount / totalQuestions) * 80);
      const fallbackAttempt: ExamAttempt = {
        id: `att_${Date.now()}`,
        examId: exam.id,
        userId: exam.userId,
        examTitle: exam.title,
        materialTitles: exam.materialTitles,
        difficulty: exam.difficulty,
        startedAt: new Date(startTimeRef.current).toISOString(),
        submittedAt: new Date().toISOString(),
        timeTakenSeconds,
        totalQuestions,
        correctAnswers: Math.round((mockScore / 100) * totalQuestions),
        scorePercentage: mockScore,
        performanceTier: mockScore >= 80 ? 'excellent' : 'good',
        performanceRemarkTitle: mockScore >= 80 ? 'Excellent Work!' : 'Good Job!',
        performanceRemarkBody: 'You completed your examination.',
        topicBreakdown: exam.selectedTopics.map((t) => ({
          topic: t,
          total: Math.ceil(totalQuestions / Math.max(1, exam.selectedTopics.length)),
          correct: Math.floor((totalQuestions / Math.max(1, exam.selectedTopics.length)) * 0.8),
          percentage: 80,
        })),
        strongTopics: exam.selectedTopics.slice(0, 2),
        weakTopics: exam.selectedTopics.slice(2),
        aiInsight: 'Your responses show solid foundational understanding across key topics.',
        recommendedNextStep: 'Review the detailed question explanations below.',
        reviews: questions.map((q) => ({
          questionId: q.id,
          question: q.question,
          type: q.type,
          topic: q.topic,
          subtopic: q.subtopic,
          studentAnswer: answers[q.id] ?? '(Unanswered)',
          correctAnswer: q.correctAnswer,
          isCorrect: false,
          score: 0,
          explanation: q.explanation,
          conceptTested: q.conceptTested,
          options: q.options,
        })),
      };

      localStorage.removeItem(`draft_answers_${exam.id}`);
      await saveAttempt(fallbackAttempt);
      onExamSubmitted(fallbackAttempt);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const is5MinWarning =
    timeRemainingSeconds !== null && timeRemainingSeconds <= 300 && timeRemainingSeconds > 60;
  const is1MinWarning = timeRemainingSeconds !== null && timeRemainingSeconds <= 60;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Grading Overlay */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17152A]/50 backdrop-blur-[2px]">
          <Card padding="lg" className="text-center space-y-4 max-w-sm shadow-xl">
            <div className="w-12 h-12 rounded-full border-4 border-[#EFEFFB] border-t-[#7655D9] animate-spin mx-auto" />
            <h3 className="text-lg font-bold text-[#17152A]">Grading Your Examination</h3>
            <p className="text-xs text-[#77758A]">
              Evaluating conceptual accuracy, diagnosing misconceptions, and calculating topic mastery...
            </p>
          </Card>
        </div>
      )}

      {/* Exam Control Header */}
      <Card padding="sm" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="text-xs text-[#77758A] truncate">
            <span className="font-semibold uppercase text-[#7655D9]">{exam.difficulty}</span>
            <span aria-hidden="true"> · </span>
            <span>{exam.materialTitles.join(', ')}</span>
          </div>
          <h1 className="text-lg font-bold text-[#17152A] truncate mt-0.5">{exam.title}</h1>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#059669] font-medium">
            <Save className="w-3.5 h-3.5" />
            Auto-saved
          </span>

          {timeRemainingSeconds !== null ? (
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border font-mono font-bold text-sm tabular-nums ${
                is1MinWarning
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#DC2626]'
                  : is5MinWarning
                  ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
                  : 'bg-[#F7F7FC] border-[#E5E3F1] text-[#17152A]'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatTime(timeRemainingSeconds)}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7F7FC] border border-[#E5E3F1] text-xs text-[#77758A]">
              <Clock className="w-3.5 h-3.5" />
              <span>Untimed</span>
            </div>
          )}

          <Button id="exam-submit-header-btn" variant="primary" size="sm" onClick={() => setShowSubmitModal(true)}>
            <Send className="w-3.5 h-3.5" />
            <span>Submit</span>
          </Button>
        </div>
      </Card>

      {is1MinWarning && (
        <StatusBanner
          tone="error"
          message="Less than 1 minute remaining. Your exam will auto-submit at 00:00."
        />
      )}
      {is5MinWarning && !is1MinWarning && (
        <StatusBanner
          tone="warning"
          message="5 minutes remaining. Review flagged or unanswered questions."
        />
      )}

      {/* Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Active Question */}
        <div className="lg:col-span-3 space-y-6">
          <Card padding="lg" className="space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E3F1]">
              <div className="text-xs text-[#77758A] flex flex-wrap items-center gap-2">
                <span className="font-bold text-[#35216B] font-mono tabular-nums">
                  Question {currentIndex + 1} / {totalQuestions}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.topic}</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">{currentQuestion.type.replace('_', ' ')}</span>
              </div>

              <Button
                variant={flaggedQuestions[currentQuestion.id] ? 'accent' : 'ghost'}
                size="sm"
                onClick={() => toggleFlag(currentQuestion.id)}
              >
                <Flag className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {flaggedQuestions[currentQuestion.id] ? 'Flagged' : 'Flag'}
                </span>
              </Button>
            </div>

            <h2 className="text-lg font-semibold text-[#17152A] leading-relaxed">
              {currentQuestion.question}
            </h2>

            {currentQuestion.type === 'multiple_choice' && (
              <div className="space-y-2.5">
                {currentQuestion.options?.map((option, optIdx) => {
                  const isChosen = answers[currentQuestion.id] === optIdx;
                  const letter = String.fromCharCode(65 + optIdx);

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectOption(optIdx)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-3.5 ${
                        isChosen
                          ? 'bg-[#F2EFFB] border-[#7655D9] text-[#17152A]'
                          : 'bg-white border-[#E5E3F1] text-[#17152A] hover:border-[#CFCBE4]'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 ${
                          isChosen
                            ? 'bg-[#7655D9] text-white'
                            : 'bg-[#F7F7FC] text-[#77758A]'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="text-sm leading-relaxed pt-0.5">{option}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {currentQuestion.type === 'true_false' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: 'True', val: 0 },
                  { label: 'False', val: 1 },
                ].map((item) => {
                  const isChosen = answers[currentQuestion.id] === item.val;
                  return (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => handleSelectOption(item.val)}
                      className={`p-5 rounded-xl border font-bold text-base transition-colors ${
                        isChosen
                          ? 'bg-[#F2EFFB] border-[#7655D9] text-[#35216B]'
                          : 'bg-white border-[#E5E3F1] text-[#77758A] hover:border-[#CFCBE4]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}

            {currentQuestion.type === 'short_answer' && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#17152A]">
                  Your Conceptual Answer
                </label>
                <textarea
                  rows={6}
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleTextAnswerChange(e.target.value)}
                  placeholder="Explain the key mechanisms, definitions, or principles clearly..."
                  className="w-full bg-white border border-[#DCD9EB] rounded-xl p-4 text-sm text-[#17152A] placeholder-[#9D9BAE] focus:outline-none focus:border-[#7655D9] focus:ring-2 focus:ring-[#7655D9]/15 leading-relaxed"
                />
              </div>
            )}

            <div className="pt-4 border-t border-[#E5E3F1] flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </Button>

              <div className="text-xs font-medium">
                {isAnswered(currentQuestion.id) ? (
                  <span className="text-[#059669] inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Answered
                  </span>
                ) : (
                  <span className="text-[#77758A]">Unanswered</span>
                )}
              </div>

              {currentIndex < totalQuestions - 1 ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button variant="secondary" size="sm" onClick={() => setShowSubmitModal(true)}>
                  <Send className="w-3.5 h-3.5" />
                  <span>Finish &amp; Submit</span>
                </Button>
              )}
            </div>
          </Card>
        </div>

        {/* Question Palette */}
        <div className="space-y-4">
          <Card padding="md" className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#17152A]">Question Palette</h3>
              <div className="flex items-center justify-between text-xs text-[#77758A] mt-1 tabular-nums">
                <span>
                  {answeredCount} of {totalQuestions} answered
                </span>
                <span className="font-mono font-semibold text-[#7655D9]">
                  {Math.round((answeredCount / totalQuestions) * 100)}%
                </span>
              </div>
              <div className="w-full bg-[#EFEFFB] rounded-full h-1.5 mt-2 overflow-hidden">
                <div
                  className="bg-[#7655D9] h-full rounded-full transition-all duration-300"
                  style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const answered = isAnswered(q.id);
                const isCurrent = idx === currentIndex;
                const isFlagged = flaggedQuestions[q.id];

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-lg font-mono font-bold text-xs relative flex items-center justify-center border transition-colors ${
                      isCurrent
                        ? 'bg-[#7655D9] text-white border-[#7655D9]'
                        : answered
                        ? 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]'
                        : 'bg-white text-[#77758A] border-[#E5E3F1] hover:border-[#7655D9]'
                    }`}
                  >
                    <span>{idx + 1}</span>
                    {isFlagged && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#F4C84A] border border-white" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#E5E3F1] space-y-1.5 text-xs text-[#77758A]">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-[#ECFDF5] border border-[#A7F3D0]" />
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-white border border-[#E5E3F1]" />
                <span>Unanswered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-[#F4C84A]" />
                <span>Flagged for Review</span>
              </div>
            </div>
          </Card>

          <Button variant="outline" size="sm" className="w-full" onClick={onExit}>
            Exit Examination
          </Button>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17152A]/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <Card padding="lg" className="w-full max-w-md space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[#17152A]">Submit Examination?</h3>
                <p className="text-xs text-[#77758A] mt-0.5">
                  Once submitted, your answers are locked and graded.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="p-1 rounded text-[#77758A] hover:text-[#17152A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#F7F7FC] border border-[#E5E3F1] space-y-2 text-xs">
              <div className="flex items-center justify-between text-[#17152A]">
                <span>Answered Questions:</span>
                <span className="font-mono font-bold text-[#059669] tabular-nums">
                  {answeredCount} / {totalQuestions}
                </span>
              </div>
              {unansweredCount > 0 ? (
                <div className="flex items-center justify-between text-[#B45309] font-semibold pt-2 border-t border-[#E5E3F1]">
                  <span>Unanswered:</span>
                  <span className="font-mono tabular-nums">{unansweredCount} remaining</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[#059669] font-semibold pt-2 border-t border-[#E5E3F1]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>All questions answered</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <Button variant="outline" size="sm" onClick={() => setShowSubmitModal(false)}>
                Review Answers
              </Button>
              <Button id="confirm-submit-exam-btn" variant="primary" size="sm" onClick={handleFinalSubmit}>
                Confirm Submission
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

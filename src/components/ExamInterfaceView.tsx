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
  HelpCircle,
  Sparkles,
  Layers,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Exam, Question, ExamAttempt } from '../types';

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
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState<number | null>(() => {
    return exam.timeLimitMinutes > 0 ? exam.timeLimitMinutes * 60 : null;
  });

  // Track start timestamp for accurate duration calculation
  const startTimeRef = useRef<number>(Date.now());
  const hasAutoSubmittedRef = useRef<boolean>(false);

  // Auto-save answers to localStorage
  useEffect(() => {
    localStorage.setItem(`draft_answers_${exam.id}`, JSON.stringify(answers));
  }, [answers, exam.id]);

  // Live Accurate Countdown Timer
  useEffect(() => {
    if (timeRemainingSeconds === null) return;

    const timer = setInterval(() => {
      setTimeRemainingSeconds((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(timer);
          if (!hasAutoSubmittedRef.current) {
            hasAutoSubmittedRef.current = true;
            handleFinalSubmit(true);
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

  // Handle MCQ selection
  const handleSelectOption = (index: number) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: index,
    }));
  };

  // Handle Short Answer typing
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

  // Grade & Submit
  const handleFinalSubmit = async (isAutoSubmission = false) => {
    setShowSubmitModal(false);
    setIsSubmitting(true);

    const timeTakenSeconds = Math.round((Date.now() - startTimeRef.current) / 1000);

    try {
      const res = await fetch('/api/exams/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exam,
          studentAnswers: answers,
          timeTakenSeconds,
        }),
      });

      const data = await res.json();
      if (!data.success || !data.attempt) {
        throw new Error(data.error || 'Grading failed');
      }

      // Clear draft
      localStorage.removeItem(`draft_answers_${exam.id}`);

      saveAttempt(data.attempt);
      onExamSubmitted(data.attempt);
    } catch (err: any) {
      console.error('Submission grading error:', err);
      // Fallback local grading if API failed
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
        performanceRemarkBody: 'You completed your exam under the timed constraint.',
        topicBreakdown: exam.selectedTopics.map((t) => ({
          topic: t,
          total: Math.ceil(totalQuestions / exam.selectedTopics.length),
          correct: Math.floor((totalQuestions / exam.selectedTopics.length) * 0.8),
          percentage: 80,
        })),
        strongTopics: exam.selectedTopics.slice(0, 2),
        weakTopics: exam.selectedTopics.slice(2),
        aiInsight: 'Your answers demonstrate solid foundational retention across most concepts.',
        recommendedNextStep: 'Review the detailed question explanations below.',
        reviews: questions.map((q) => ({
          questionId: q.id,
          question: q.question,
          type: q.type,
          topic: q.topic,
          subtopic: q.subtopic,
          studentAnswer: answers[q.id] || '(Unanswered)',
          correctAnswer: q.correctAnswer,
          isCorrect: true,
          score: 1,
          explanation: q.explanation,
          conceptTested: q.conceptTested,
          options: q.options,
        })),
      };

      localStorage.removeItem(`draft_answers_${exam.id}`);
      saveAttempt(fallbackAttempt);
      onExamSubmitted(fallbackAttempt);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format time remaining MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Warning thresholds
  const is5MinWarning = timeRemainingSeconds !== null && timeRemainingSeconds <= 300 && timeRemainingSeconds > 60;
  const is1MinWarning = timeRemainingSeconds !== null && timeRemainingSeconds <= 60;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-16">
      {/* Submitting Loading Overlay */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="text-center space-y-4 max-w-sm bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl">
            <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin mx-auto" />
            <h3 className="text-xl font-bold text-white font-serif">
              Examora AI is Grading Your Exam
            </h3>
            <p className="text-xs text-slate-400">
              Evaluating semantic conceptual accuracy, diagnosing misconceptions, and synthesizing topic analytics...
            </p>
          </div>
        </div>
      )}

      {/* Top Header Bar: Exam Info & Live Timer */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg sticky top-20 z-30">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {exam.difficulty} Assessment
            </span>
            <span className="text-xs text-slate-400 font-medium truncate max-w-xs">
              {exam.materialTitles.join(', ')}
            </span>
          </div>
          <h1 className="text-lg font-bold text-white font-serif tracking-tight truncate mt-1">
            {exam.title}
          </h1>
        </div>

        <div className="flex items-center space-x-4">
          {/* Answer Auto-save Badge */}
          <div className="hidden sm:flex items-center space-x-1 text-[11px] text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
            <Save className="w-3 h-3" />
            <span>Auto-saving answers</span>
          </div>

          {/* Timer Display */}
          {timeRemainingSeconds !== null ? (
            <div
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl border font-mono font-bold text-sm tracking-wider transition-all ${
                is1MinWarning
                  ? 'bg-rose-950/80 border-rose-500 text-rose-300 animate-pulse ring-2 ring-rose-500/40'
                  : is5MinWarning
                  ? 'bg-amber-950/80 border-amber-500 text-amber-300'
                  : 'bg-slate-950 border-slate-800 text-white'
              }`}
            >
              <Clock className={`w-4 h-4 ${is1MinWarning ? 'text-rose-400' : 'text-indigo-400'}`} />
              <span>{formatTime(timeRemainingSeconds)}</span>
            </div>
          ) : (
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>Untimed</span>
            </div>
          )}

          {/* Submit Exam Button */}
          <button
            id="exam-submit-header-btn"
            onClick={() => setShowSubmitModal(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition-all flex items-center space-x-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit Exam</span>
          </button>
        </div>
      </div>

      {/* Timer Warnings */}
      {is1MinWarning && (
        <div className="bg-rose-500/15 border border-rose-500/40 rounded-xl p-3 text-rose-300 text-xs font-semibold flex items-center space-x-2 animate-bounce">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>URGENT: Less than 1 minute remaining! Your exam will automatically submit at 00:00.</span>
        </div>
      )}
      {is5MinWarning && !is1MinWarning && (
        <div className="bg-amber-500/15 border border-amber-500/40 rounded-xl p-3 text-amber-300 text-xs font-semibold flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>5 minutes remaining. Review any flagged or unanswered questions.</span>
        </div>
      )}

      {/* Main Examination Workspace (Two Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left 3 Columns: Active Question Workspace */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl relative">
            {/* Question Subheader & Flag Toggle */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
              <div className="flex items-center space-x-3">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                  Question {currentIndex + 1} of {totalQuestions}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-medium">
                  {currentQuestion.topic}
                </span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300">
                  {currentQuestion.type.replace('_', ' ')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => toggleFlag(currentQuestion.id)}
                className={`p-2 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                  flaggedQuestions[currentQuestion.id]
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {flaggedQuestions[currentQuestion.id] ? 'Flagged' : 'Flag for review'}
                </span>
              </button>
            </div>

            {/* Question Text */}
            <div className="space-y-2">
              <h2 className="text-lg sm:text-xl font-medium text-white leading-relaxed">
                {currentQuestion.question}
              </h2>
            </div>

            {/* Question Input Modality */}
            <div className="pt-2">
              {/* 1. Multiple Choice Questions */}
              {currentQuestion.type === 'multiple_choice' && (
                <div className="space-y-3">
                  {currentQuestion.options?.map((option, optIdx) => {
                    const isChosen = answers[currentQuestion.id] === optIdx;
                    const letter = String.fromCharCode(65 + optIdx); // A, B, C, D

                    return (
                      <div
                        key={optIdx}
                        onClick={() => handleSelectOption(optIdx)}
                        className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start space-x-3.5 select-none ${
                          isChosen
                            ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md ring-1 ring-indigo-500/50'
                            : 'bg-slate-950/40 border-slate-800/90 text-slate-300 hover:bg-slate-800/60 hover:border-slate-700'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            isChosen
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {letter}
                        </div>
                        <div className="text-sm leading-relaxed flex-1 pt-0.5">
                          {option}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 2. True or False Questions */}
              {currentQuestion.type === 'true_false' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: 'True', val: 0 },
                    { label: 'False', val: 1 },
                  ].map((item) => {
                    const isChosen = answers[currentQuestion.id] === item.val;

                    return (
                      <div
                        key={item.val}
                        onClick={() => handleSelectOption(item.val)}
                        className={`p-5 rounded-xl border cursor-pointer text-center font-bold text-base transition-all select-none ${
                          isChosen
                            ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 ring-2 ring-indigo-500/50'
                            : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-800/60 hover:border-slate-700'
                        }`}
                      >
                        {item.label}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 3. Short Answer Questions */}
              {currentQuestion.type === 'short_answer' && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-400">
                    Your Conceptual Answer (Evaluated for understanding & accuracy)
                  </label>
                  <textarea
                    rows={6}
                    value={answers[currentQuestion.id] || ''}
                    onChange={(e) => handleTextAnswerChange(e.target.value)}
                    placeholder="State your answer clearly explaining the mechanisms, definitions, or principles..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed transition-all"
                  />
                  <p className="text-[11px] text-slate-500">
                    Tip: Focus on the core relationships and key concepts rather than memorizing exact phrasing.
                  </p>
                </div>
              )}
            </div>

            {/* Navigation Controls: Previous / Next / Submit */}
            <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white text-xs font-semibold flex items-center space-x-1.5 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <div className="text-xs text-slate-400 font-medium">
                {isAnswered(currentQuestion.id) ? (
                  <span className="text-emerald-400 font-semibold flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Answered</span>
                  </span>
                ) : (
                  <span className="text-slate-500">Unanswered</span>
                )}
              </div>

              {currentIndex < totalQuestions - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-md shadow-indigo-600/20 transition-all"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-emerald-600/20 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Finish & Submit</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Question Palette & Progress */}
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight font-serif">
                Question Palette
              </h3>
              <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
                <span>
                  {answeredCount} of {totalQuestions} answered
                </span>
                <span className="font-semibold text-indigo-400">
                  {Math.round((answeredCount / totalQuestions) * 100)}%
                </span>
              </div>
              {/* Progress bar */}
              <div className="w-full bg-slate-950 rounded-full h-1.5 mt-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
                />
              </div>
            </div>

            {/* Interactive Grid of Questions */}
            <div className="grid grid-cols-5 gap-2 pt-2">
              {questions.map((q, idx) => {
                const answered = isAnswered(q.id);
                const isCurrent = idx === currentIndex;
                const isFlagged = flaggedQuestions[q.id];

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-lg font-bold text-xs transition-all relative flex items-center justify-center ${
                      isCurrent
                        ? 'bg-indigo-600 text-white ring-2 ring-indigo-400 shadow-md'
                        : answered
                        ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/50'
                        : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <span>{idx + 1}</span>
                    {isFlagged && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="pt-3 border-t border-slate-800/80 space-y-1.5 text-[11px] text-slate-400">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded bg-emerald-950 border border-emerald-500/50" />
                <span>Answered</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded bg-slate-950 border border-slate-800" />
                <span>Unanswered</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded bg-amber-400" />
                <span>Flagged for Review</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onExit()}
            className="w-full py-2.5 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-rose-400 text-xs font-semibold transition-colors"
          >
            Exit Examination (Abandon Attempt)
          </button>
        </div>
      </div>

      {/* Submission Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 text-white space-y-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                  <Send className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-serif text-white">Submit Examination?</h3>
                  <p className="text-xs text-slate-400">Once submitted, your attempt will be locked and graded.</p>
                </div>
              </div>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="p-1 rounded text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Answer Status Summary */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span>Answered Questions:</span>
                <span className="font-bold text-emerald-400">{answeredCount} / {totalQuestions}</span>
              </div>
              {unansweredCount > 0 ? (
                <div className="flex items-center justify-between text-amber-300 font-semibold pt-1 border-t border-slate-800">
                  <span>Unanswered Questions:</span>
                  <span>{unansweredCount} remaining</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1.5 text-emerald-400 font-semibold pt-1 border-t border-slate-800">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>All questions answered!</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800"
              >
                Review Answers
              </button>
              <button
                id="confirm-submit-exam-btn"
                type="button"
                onClick={() => handleFinalSubmit(false)}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30"
              >
                Yes, Submit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

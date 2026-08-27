import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Sparkles,
  HelpCircle,
  Bookmark,
  Filter,
  Layers,
  ChevronDown,
} from 'lucide-react';
import { ExamAttempt } from '../types';

interface QuestionReviewViewProps {
  attempt: ExamAttempt;
  onBack: () => void;
}

export const QuestionReviewView: React.FC<QuestionReviewViewProps> = ({
  attempt,
  onBack,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'incorrect' | 'correct'>('all');
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>('all');

  const allReviews = attempt.reviews || [];

  // Filter reviews
  const filteredReviews = allReviews.filter((rev) => {
    if (filterMode === 'incorrect' && rev.isCorrect) return false;
    if (filterMode === 'correct' && !rev.isCorrect) return false;
    if (selectedTopicFilter !== 'all' && rev.topic !== selectedTopicFilter) return false;
    return true;
  });

  const availableTopics = Array.from(new Set(allReviews.map((r) => r.topic)));

  const correctCount = allReviews.filter((r) => r.isCorrect).length;
  const incorrectCount = allReviews.length - correctCount;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-16">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Exam Results</span>
        </button>

        <div className="text-xs text-slate-400 font-medium">
          {attempt.examTitle}
        </div>
      </div>

      {/* Review Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white tracking-tight">
            Detailed Question Explanations & Diagnostics
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review your answers with semantic grading explanations, misconception diagnoses, and core concept references.
          </p>
        </div>

        {/* Quick stat pill */}
        <div className="flex items-center space-x-3 text-xs shrink-0">
          <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-semibold flex items-center space-x-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{correctCount} Correct</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 font-semibold flex items-center space-x-1.5">
            <XCircle className="w-4 h-4 text-rose-400" />
            <span>{incorrectCount} Incorrect</span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-semibold text-slate-300">Filter:</span>
          <button
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1 rounded-lg font-medium transition-all ${
              filterMode === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            All ({allReviews.length})
          </button>
          <button
            onClick={() => setFilterMode('incorrect')}
            className={`px-3 py-1 rounded-lg font-medium transition-all ${
              filterMode === 'incorrect'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Incorrect Only ({incorrectCount})
          </button>
          <button
            onClick={() => setFilterMode('correct')}
            className={`px-3 py-1 rounded-lg font-medium transition-all ${
              filterMode === 'correct'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Correct Only ({correctCount})
          </button>
        </div>

        {/* Topic dropdown */}
        {availableTopics.length > 1 && (
          <div className="flex items-center space-x-2">
            <span className="text-slate-400">Topic:</span>
            <select
              value={selectedTopicFilter}
              onChange={(e) => setSelectedTopicFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">All Topics</option>
              {availableTopics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Questions Review List */}
      <div className="space-y-4">
        {filteredReviews.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center text-slate-400 text-xs">
            No questions match your current filter criteria.
          </div>
        ) : (
          filteredReviews.map((rev, idx) => {
            const isCorrect = rev.isCorrect;

            return (
              <div
                key={rev.questionId || idx}
                className={`bg-slate-900 border rounded-2xl p-6 space-y-4 transition-all shadow-md ${
                  isCorrect
                    ? 'border-emerald-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/20'
                    : 'border-rose-500/40 bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/20'
                }`}
              >
                {/* Question Header & Status */}
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Question {idx + 1}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                        {rev.topic}
                      </span>
                      {rev.subtopic && (
                        <span className="text-[11px] text-slate-400">• {rev.subtopic}</span>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isCorrect ? (
                      <div className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-xs border border-emerald-500/30">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Correct</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 font-bold text-xs border border-rose-500/30">
                        <XCircle className="w-3.5 h-3.5 text-rose-400" />
                        <span>Incorrect</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Question Prompt */}
                <div className="font-semibold text-base text-white leading-relaxed">
                  {rev.question}
                </div>

                {/* Multiple choice options preview if present */}
                {rev.options && rev.options.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {rev.options.map((opt, optIdx) => {
                      const letter = String.fromCharCode(65 + optIdx);
                      const isStudentChosen = String(rev.studentAnswer) === String(optIdx) || rev.studentAnswer === opt;
                      const isCorrectChoice = String(rev.correctAnswer) === String(optIdx) || rev.correctAnswer === opt;

                      return (
                        <div
                          key={optIdx}
                          className={`p-2.5 rounded-lg text-xs flex items-center justify-between border ${
                            isCorrectChoice
                              ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                              : isStudentChosen && !isCorrectChoice
                              ? 'bg-rose-950/40 border-rose-500/50 text-rose-200 line-through opacity-80'
                              : 'bg-slate-950/40 border-slate-800 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <span className="font-bold">{letter}.</span>
                            <span>{opt}</span>
                          </div>
                          {isCorrectChoice && (
                            <span className="text-[10px] font-bold text-emerald-400 uppercase">
                              Correct Choice
                            </span>
                          )}
                          {isStudentChosen && !isCorrectChoice && (
                            <span className="text-[10px] font-bold text-rose-400 uppercase">
                              Your Selection
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Answers Comparison Box */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div
                    className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                      isCorrect
                        ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                        : 'bg-rose-950/30 border-rose-500/40 text-rose-200'
                    }`}
                  >
                    <span className="font-bold uppercase text-[10px] tracking-wider text-slate-400 block">
                      Your Answer:
                    </span>
                    <p className="font-medium text-white">
                      {String(rev.studentAnswer) === '0' && rev.options ? rev.options[0] :
                       String(rev.studentAnswer) === '1' && rev.options ? rev.options[1] :
                       String(rev.studentAnswer) === '2' && rev.options ? rev.options[2] :
                       String(rev.studentAnswer) === '3' && rev.options ? rev.options[3] :
                       String(rev.studentAnswer || '(Left blank)')}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-1">
                    <span className="font-bold uppercase text-[10px] tracking-wider text-emerald-400 block">
                      Correct Answer:
                    </span>
                    <p className="font-medium text-emerald-200">
                      {String(rev.correctAnswer) === '0' && rev.options ? rev.options[0] :
                       String(rev.correctAnswer) === '1' && rev.options ? rev.options[1] :
                       String(rev.correctAnswer) === '2' && rev.options ? rev.options[2] :
                       String(rev.correctAnswer) === '3' && rev.options ? rev.options[3] :
                       String(rev.correctAnswer)}
                    </p>
                  </div>
                </div>

                {/* AI Pedagogical Diagnosis */}
                <div className="space-y-2 pt-2 text-xs">
                  {/* Why incorrect diagnosis */}
                  {!isCorrect && (
                    <div className="p-3.5 rounded-xl bg-rose-950/20 border border-rose-500/30 space-y-1">
                      <div className="font-bold text-rose-300 flex items-center space-x-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                        <span>Why Your Answer Was Incorrect (Misconception Diagnosis):</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        {rev.misconception ||
                          'The selected response confuses the underlying mechanism with a secondary or opposite effect.'}
                      </p>
                    </div>
                  )}

                  {/* What you should understand instead */}
                  <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-500/30 space-y-1">
                    <div className="font-bold text-indigo-300 flex items-center space-x-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{isCorrect ? 'Core Concept Explanation:' : 'What You Should Understand Instead:'}</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      {rev.correctConcept || rev.explanation}
                    </p>
                  </div>

                  {/* Source Grounding Box */}
                  {rev.sourceGrounding && (
                    <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-1 text-xs">
                      <div className="font-bold text-amber-300 flex items-center justify-between">
                        <div className="flex items-center space-x-1.5">
                          <Layers className="w-3.5 h-3.5 text-amber-400" />
                          <span>Grounded in Uploaded Material:</span>
                        </div>
                        {rev.sourceGrounding.sourceReference && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-500/30">
                            {rev.sourceGrounding.sourceReference}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-300 text-xs italic bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80 mt-1.5">
                        "{rev.sourceGrounding.supportingText || rev.sourceGrounding.exactFactOrQuote}"
                      </p>
                    </div>
                  )}

                  {/* Concept Tested Tag */}
                  {rev.conceptTested && (
                    <div className="text-[11px] text-slate-400 flex items-center space-x-1.5 pt-1">
                      <Bookmark className="w-3 h-3 text-indigo-400" />
                      <span>Concept Tested:</span>
                      <span className="text-slate-200 font-semibold">{rev.conceptTested}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Back CTA */}
      <div className="pt-4 flex justify-center">
        <button
          onClick={onBack}
          className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition-all"
        >
          Return to Exam Results
        </button>
      </div>
    </div>
  );
};

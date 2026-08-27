import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  BarChart2,
  Sliders,
  Layers,
  ArrowRight,
  ShieldAlert,
  Flame,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DifficultyLevel, QuestionType, Exam, Question } from '../types';

interface CreateExamViewProps {
  initialMaterialId?: string;
  initialSelectedTopics?: string[];
  onExamStarted: () => void;
  onCancel: () => void;
}

export const CreateExamView: React.FC<CreateExamViewProps> = ({
  initialMaterialId,
  initialSelectedTopics,
  onExamStarted,
  onCancel,
}) => {
  const { materials, startExam, user } = useApp();

  // Selected Material IDs
  const [selectedMaterialIds, setSelectedMaterialIds] = useState<string[]>(() => {
    if (initialMaterialId && materials.some((m) => m.id === initialMaterialId)) {
      return [initialMaterialId];
    }
    return materials.length > 0 ? [materials[0].id] : [];
  });

  // Selected Topics
  const [testAllTopics, setTestAllTopics] = useState(true);
  const [selectedTopicNames, setSelectedTopicNames] = useState<string[]>(initialSelectedTopics || []);

  // Question Count
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [customQuestionCount, setCustomQuestionCount] = useState<string>('');

  // Difficulty
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('medium');

  // Question Types
  const [selectedQuestionTypes, setSelectedQuestionTypes] = useState<QuestionType[]>([
    'multiple_choice',
    'true_false',
    'short_answer',
  ]);

  // Exam Timer in Minutes (0 = No timer)
  const [timeLimitMinutes, setTimeLimitMinutes] = useState<number>(15);
  const [customTimeLimit, setCustomTimeLimit] = useState<string>('');

  // Generation status
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Available topics across chosen materials
  const activeMaterials = materials.filter((m) => selectedMaterialIds.includes(m.id));
  const availableTopics: string[] = Array.from(
    new Set(activeMaterials.flatMap((m) => m.topics.map((t) => t.name)))
  );

  // Update default selected topics when active materials change
  useEffect(() => {
    if (testAllTopics) {
      setSelectedTopicNames(availableTopics);
    }
  }, [selectedMaterialIds, testAllTopics]);

  const toggleMaterial = (id: string) => {
    setSelectedMaterialIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev; // keep at least one
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const toggleTopic = (topicName: string) => {
    setTestAllTopics(false);
    setSelectedTopicNames((prev) =>
      prev.includes(topicName)
        ? prev.filter((t) => t !== topicName)
        : [...prev, topicName]
    );
  };

  const toggleQuestionType = (type: QuestionType) => {
    setSelectedQuestionTypes((prev) => {
      if (prev.includes(type)) {
        if (prev.length === 1) return prev; // keep at least 1 type
        return prev.filter((t) => t !== type);
      } else {
        return [...prev, type];
      }
    });
  };

  const handleGenerateExam = async () => {
    if (selectedMaterialIds.length === 0) {
      setGenerationError('Please select at least one study material.');
      return;
    }
    const finalTopics = testAllTopics || selectedTopicNames.length === 0 ? availableTopics : selectedTopicNames;
    if (finalTopics.length === 0) {
      setGenerationError('Please select at least one topic to test.');
      return;
    }

    const finalQuestionCount = customQuestionCount ? parseInt(customQuestionCount, 10) : questionCount;
    if (!finalQuestionCount || finalQuestionCount < 1) {
      setGenerationError('Please choose a valid number of questions.');
      return;
    }

    const finalTimer = customTimeLimit ? parseInt(customTimeLimit, 10) : timeLimitMinutes;

    setIsGenerating(true);
    setGenerationProgress(10);
    setGenerationError(null);

    const progressTimer = setInterval(() => {
      setGenerationProgress((p) => (p < 90 ? p + 15 : p));
    }, 600);

    try {
      // Gather all knowledge base components from active materials
      const allChunks = activeMaterials.flatMap((m) => m.contentChunks || []);
      const allFacts = activeMaterials.flatMap((m) => m.facts || []);
      const allDefinitions = activeMaterials.flatMap((m) => m.definitions || []);
      const combinedRawText = activeMaterials.map((m) => m.rawExtractedText || m.summary).join('\n\n');
      const combinedSummary = activeMaterials.map((m) => `Material: ${m.title}\nSummary: ${m.summary}\nTopics: ${m.topics.map((t) => t.name).join(', ')}`).join('\n\n');

      const res = await fetch('/api/exams/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          materialSummary: combinedSummary,
          selectedTopics: finalTopics,
          questionCount: finalQuestionCount,
          difficulty,
          questionTypes: selectedQuestionTypes,
          contentChunks: allChunks,
          facts: allFacts,
          definitions: allDefinitions,
          rawExtractedText: combinedRawText,
        }),
      });

      clearInterval(progressTimer);
      setGenerationProgress(100);

      const data = await res.json();

      if (!data.success || !data.questions || data.questions.length === 0) {
        throw new Error(data.error || data.details || 'Failed to generate questions.');
      }

      const generatedExam: Exam = {
        id: `exam_${Date.now()}`,
        userId: user?.id || 'usr_joshua_1',
        title: `${difficulty.toUpperCase()} Assessment: ${activeMaterials[0]?.title || 'Custom Exam'}`,
        materialIds: selectedMaterialIds,
        materialTitles: activeMaterials.map((m) => m.title),
        selectedTopics: finalTopics,
        questionCount: data.questions.length,
        difficulty,
        questionTypes: selectedQuestionTypes,
        timeLimitMinutes: finalTimer,
        createdAt: new Date().toISOString(),
        questions: data.questions,
      };

      setTimeout(() => {
        setIsGenerating(false);
        startExam(generatedExam);
        onExamStarted();
      }, 500);
    } catch (err: any) {
      clearInterval(progressTimer);
      console.error('Exam generation failed:', err);
      setIsGenerating(false);
      setGenerationError(err.message || 'Failed to generate exam. Please check server logs.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold mb-2">
          <Sliders className="w-3.5 h-3.5" />
          <span>Exam Configuration Engine</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif">
          Create New Examination
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          Customize difficulty using Bloom&apos;s Taxonomy standards, choose target topics, select question formats, and establish timer parameters.
        </p>
      </div>

      {/* Generation Loading State */}
      {isGenerating ? (
        <div className="rounded-2xl bg-slate-900 border border-indigo-500/40 p-8 sm:p-12 text-center space-y-6 shadow-2xl shadow-indigo-950/60">
          <div className="relative mx-auto w-16 h-16 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
            <Sparkles className="w-7 h-7 text-indigo-400 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white font-serif">
              Generating Cognitive {difficulty.toUpperCase()} Questions
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              Examora AI is strictly grounding each question and creating realistic distractors from your study material...
            </p>
          </div>
          {/* Progress Bar */}
          <div className="max-w-sm mx-auto w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-indigo-500 to-blue-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${generationProgress}%` }}
            />
          </div>
        </div>
      ) : (
        /* Configuration Form */
        <div className="space-y-8">
          {generationError && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{generationError}</span>
            </div>
          )}

          {/* A. Select Material */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white tracking-tight flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-md bg-indigo-600/30 text-indigo-400 font-bold text-xs flex items-center justify-center">
                    A
                  </span>
                  <span>Select Study Material</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Choose one or more study documents to synthesize questions from
                </p>
              </div>
              <span className="text-xs text-slate-400 font-medium">
                {selectedMaterialIds.length} selected
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {materials.map((mat) => {
                const isSelected = selectedMaterialIds.includes(mat.id);
                return (
                  <div
                    key={mat.id}
                    onClick={() => toggleMaterial(mat.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-indigo-950/50 border-indigo-500 text-white shadow-sm'
                        : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="font-semibold text-sm text-slate-200 truncate pr-2">
                        {mat.title}
                      </div>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-900 border-slate-700 mt-0.5"
                      />
                    </div>
                    <div className="text-xs text-slate-400 mt-1 line-clamp-1">{mat.summary}</div>
                    <div className="mt-2 text-[11px] text-indigo-300/80 font-medium">
                      {mat.stats.topicCount} Topics • {mat.stats.subtopicCount} Subtopics
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* B. Select Topics */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white tracking-tight flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-md bg-indigo-600/30 text-indigo-400 font-bold text-xs flex items-center justify-center">
                    B
                  </span>
                  <span>Select Topics to Cover</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  The examination questions will be strictly restricted to the selected topics
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setTestAllTopics(true);
                    setSelectedTopicNames(availableTopics);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    testAllTopics
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Test Everything ({availableTopics.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTestAllTopics(false)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    !testAllTopics
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Choose Specific
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {availableTopics.map((topicName) => {
                const isSelected = testAllTopics || selectedTopicNames.includes(topicName);
                return (
                  <button
                    key={topicName}
                    type="button"
                    onClick={() => toggleTopic(topicName)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center space-x-1.5 ${
                      isSelected
                        ? 'bg-indigo-600/20 border-indigo-500/60 text-indigo-200'
                        : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span>{topicName}</span>
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* C. Number of Questions */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center space-x-2">
                <span className="w-6 h-6 rounded-md bg-indigo-600/30 text-indigo-400 font-bold text-xs flex items-center justify-center">
                  C
                </span>
                <span>Number of Questions</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Choose length for rapid diagnostics or full comprehensive mock exams
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {[5, 10, 20, 30, 50].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    setQuestionCount(num);
                    setCustomQuestionCount('');
                  }}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                    questionCount === num && !customQuestionCount
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                      : 'bg-slate-950/60 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {num} Questions
                </button>
              ))}

              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min="1"
                  max="60"
                  placeholder="Custom"
                  value={customQuestionCount}
                  onChange={(e) => setCustomQuestionCount(e.target.value)}
                  className="w-24 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-center font-semibold"
                />
                <span className="text-xs text-slate-400">Qty</span>
              </div>
            </div>
          </div>

          {/* D. Difficulty Level (Bloom's Taxonomy) */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center space-x-2">
                <span className="w-6 h-6 rounded-md bg-indigo-600/30 text-indigo-400 font-bold text-xs flex items-center justify-center">
                  D
                </span>
                <span>Cognitive Difficulty Level</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Questions are architected based on educational Bloom&apos;s Taxonomy principles
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* EASY */}
              <div
                onClick={() => setDifficulty('easy')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  difficulty === 'easy'
                    ? 'bg-emerald-950/40 border-emerald-500 text-white shadow-sm'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-emerald-400">EASY</span>
                  <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                    Recall
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Direct definitions, simple facts, basic formulas, and single-step recognition.
                </p>
              </div>

              {/* MEDIUM */}
              <div
                onClick={() => setDifficulty('medium')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  difficulty === 'medium'
                    ? 'bg-indigo-950/40 border-indigo-500 text-white shadow-sm'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-indigo-400">MEDIUM</span>
                  <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                    Application
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Conceptual comprehension, applying mechanisms, explaining relationships and cause-and-effect.
                </p>
              </div>

              {/* HARD */}
              <div
                onClick={() => setDifficulty('hard')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  difficulty === 'hard'
                    ? 'bg-amber-950/40 border-amber-500 text-white shadow-sm'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-amber-400">HARD</span>
                  <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                    Analysis
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Multi-step problem solving, analyzing edge conditions, comparing contrasting models, and diagnostic error prediction.
                </p>
              </div>

              {/* EXPERT */}
              <div
                onClick={() => setDifficulty('expert')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  difficulty === 'expert'
                    ? 'bg-rose-950/40 border-rose-500 text-white shadow-sm'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-rose-400">EXPERT</span>
                  <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">
                    Synthesis
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Deep theoretical synthesis across multiple chapters, subtle edge cases, complex scenario evaluation.
                </p>
              </div>
            </div>
          </div>

          {/* E. Question Types */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center space-x-2">
                <span className="w-6 h-6 rounded-md bg-indigo-600/30 text-indigo-400 font-bold text-xs flex items-center justify-center">
                  E
                </span>
                <span>Question Types</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Select one or more question modalities
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => toggleQuestionType('multiple_choice')}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  selectedQuestionTypes.includes('multiple_choice')
                    ? 'bg-indigo-950/40 border-indigo-500 text-white'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-xs text-indigo-300">Multiple Choice</span>
                  <input
                    type="checkbox"
                    checked={selectedQuestionTypes.includes('multiple_choice')}
                    onChange={() => {}}
                    className="w-3.5 h-3.5 rounded text-indigo-600 bg-slate-900 border-slate-700"
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  4 plausible options with realistic distractors
                </p>
              </button>

              <button
                type="button"
                onClick={() => toggleQuestionType('true_false')}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  selectedQuestionTypes.includes('true_false')
                    ? 'bg-indigo-950/40 border-indigo-500 text-white'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-xs text-indigo-300">True or False</span>
                  <input
                    type="checkbox"
                    checked={selectedQuestionTypes.includes('true_false')}
                    onChange={() => {}}
                    className="w-3.5 h-3.5 rounded text-indigo-600 bg-slate-900 border-slate-700"
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Binary conceptual verification statements
                </p>
              </button>

              <button
                type="button"
                onClick={() => toggleQuestionType('short_answer')}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  selectedQuestionTypes.includes('short_answer')
                    ? 'bg-indigo-950/40 border-indigo-500 text-white'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-xs text-indigo-300">Short Answer</span>
                  <input
                    type="checkbox"
                    checked={selectedQuestionTypes.includes('short_answer')}
                    onChange={() => {}}
                    className="w-3.5 h-3.5 rounded text-indigo-600 bg-slate-900 border-slate-700"
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Semantic AI evaluation based on meaning
                </p>
              </button>
            </div>
          </div>

          {/* F. Exam Timer */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center space-x-2">
                <span className="w-6 h-6 rounded-md bg-indigo-600/30 text-indigo-400 font-bold text-xs flex items-center justify-center">
                  F
                </span>
                <span>Examination Timer</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Includes 5-minute and 1-minute countdown warnings with auto-submission on 00:00
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {[
                { label: 'No Timer', min: 0 },
                { label: '5 Mins', min: 5 },
                { label: '10 Mins', min: 10 },
                { label: '15 Mins', min: 15 },
                { label: '30 Mins', min: 30 },
                { label: '45 Mins', min: 45 },
                { label: '1 Hour', min: 60 },
              ].map((t) => (
                <button
                  key={t.min}
                  type="button"
                  onClick={() => {
                    setTimeLimitMinutes(t.min);
                    setCustomTimeLimit('');
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    timeLimitMinutes === t.min && !customTimeLimit
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                      : 'bg-slate-950/60 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}

              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min="1"
                  max="180"
                  placeholder="Custom"
                  value={customTimeLimit}
                  onChange={(e) => setCustomTimeLimit(e.target.value)}
                  className="w-20 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-center font-semibold"
                />
                <span className="text-xs text-slate-400">Min</span>
              </div>
            </div>
          </div>

          {/* Launch CTA */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end space-x-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              id="generate-exam-btn"
              type="button"
              onClick={handleGenerateExam}
              className="px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center space-x-2 transition-all hover:scale-[1.02]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate & Begin Exam</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

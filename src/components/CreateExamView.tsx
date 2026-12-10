import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authorizedFetch } from '../lib/apiClient';
import { DifficultyLevel, QuestionType, Exam } from '../types';
import { Button, Card, StatusBanner, inputBaseClass } from './ui/DesignPrimitives';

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
  const { materials, startExam, firebaseUser, loadSampleStudyKit } = useApp();

  const [selectedMaterialIds, setSelectedMaterialIds] = useState<string[]>(() => {
    if (initialMaterialId && materials.some((m) => m.id === initialMaterialId)) {
      return [initialMaterialId];
    }
    return materials.length > 0 ? [materials[0].id] : [];
  });

  const [testAllTopics, setTestAllTopics] = useState(
    !(initialSelectedTopics && initialSelectedTopics.length > 0)
  );
  const [selectedTopicNames, setSelectedTopicNames] = useState<string[]>(initialSelectedTopics || []);

  const [questionCount, setQuestionCount] = useState<number>(10);
  const [customQuestionCount, setCustomQuestionCount] = useState<string>('');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('medium');
  const [selectedQuestionTypes, setSelectedQuestionTypes] = useState<QuestionType[]>([
    'multiple_choice',
    'true_false',
    'short_answer',
  ]);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState<number>(15);
  const [customTimeLimit, setCustomTimeLimit] = useState<string>('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [loadingSamples, setLoadingSamples] = useState(false);

  const activeMaterials = materials.filter((m) => selectedMaterialIds.includes(m.id));
  const availableTopics: string[] = Array.from(
    new Set(activeMaterials.flatMap((m) => m.topics.map((t) => t.name)))
  );

  useEffect(() => {
    if (selectedMaterialIds.length === 0 && materials.length > 0) {
      setSelectedMaterialIds([materials[0].id]);
    }
  }, [materials, selectedMaterialIds.length]);

  useEffect(() => {
    if (testAllTopics) {
      setSelectedTopicNames(availableTopics);
    }
  }, [selectedMaterialIds, testAllTopics]);

  const toggleMaterial = (id: string) => {
    setSelectedMaterialIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  };

  const toggleTopic = (topicName: string) => {
    setTestAllTopics(false);
    setSelectedTopicNames((prev) =>
      prev.includes(topicName) ? prev.filter((t) => t !== topicName) : [...prev, topicName]
    );
  };

  const toggleQuestionType = (type: QuestionType) => {
    setSelectedQuestionTypes((prev) => {
      if (prev.includes(type)) {
        if (prev.length === 1) return prev;
        return prev.filter((t) => t !== type);
      }
      return [...prev, type];
    });
  };

  const handleGenerateExam = async () => {
    if (selectedMaterialIds.length === 0) {
      setGenerationError('Please select at least one study material.');
      return;
    }
    const finalTopics =
      testAllTopics || selectedTopicNames.length === 0 ? availableTopics : selectedTopicNames;
    if (finalTopics.length === 0) {
      setGenerationError('Please select at least one topic to test.');
      return;
    }

    const finalQuestionCount = customQuestionCount ? parseInt(customQuestionCount, 10) : questionCount;
    if (!finalQuestionCount || finalQuestionCount < 1 || finalQuestionCount > 60) {
      setGenerationError('Choose between 1 and 60 questions.');
      return;
    }

    const finalTimer = customTimeLimit ? parseInt(customTimeLimit, 10) : timeLimitMinutes;

    setIsGenerating(true);
    setGenerationProgress(15);
    setGenerationError(null);

    const progressTimer = setInterval(() => {
      setGenerationProgress((p) => (p < 90 ? p + 15 : p));
    }, 600);

    try {
      const allChunks = activeMaterials.flatMap((m) => m.contentChunks || []);
      const allFacts = activeMaterials.flatMap((m) => m.facts || []);
      const allDefinitions = activeMaterials.flatMap((m) => m.definitions || []);
      const combinedRawText = activeMaterials.map((m) => m.rawExtractedText || m.summary).join('\n\n');
      const combinedSummary = activeMaterials
        .map(
          (m) =>
            `Material: ${m.title}\nSummary: ${m.summary}\nTopics: ${m.topics.map((t) => t.name).join(', ')}`
        )
        .join('\n\n');

      const res = await authorizedFetch('/api/exams/generate', {
        method: 'POST',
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
      if (!res.ok || !data.success || !data.questions || data.questions.length === 0) {
        throw new Error(data.error || data.details || 'Failed to generate questions.');
      }

      const generatedExam: Exam = {
        id: `exam_${Date.now()}`,
        userId: firebaseUser?.uid || 'guest',
        title: `${difficulty.toUpperCase()} Assessment: ${activeMaterials[0]?.title || 'Custom Exam'}`,
        materialIds: selectedMaterialIds,
        materialTitles: activeMaterials.map((m) => m.title),
        selectedTopics: finalTopics,
        questionCount: data.questions.length,
        difficulty,
        questionTypes: selectedQuestionTypes,
        timeLimitMinutes: Number.isNaN(finalTimer) ? 0 : finalTimer,
        createdAt: new Date().toISOString(),
        questions: data.questions,
      };

      setTimeout(() => {
        setIsGenerating(false);
        startExam(generatedExam);
        onExamStarted();
      }, 450);
    } catch (err: any) {
      clearInterval(progressTimer);
      console.error('Exam generation failed:', err);
      setIsGenerating(false);
      setGenerationError(err.message || 'Failed to generate exam. Please try again.');
    }
  };

  if (materials.length === 0) {
    return (
      <div className="max-w-3xl mx-auto">
        <Card padding="lg" className="text-center space-y-4">
          <BookOpen className="w-10 h-10 text-[#77758A] mx-auto" />
          <h1 className="text-xl font-bold text-[#17152A]">No Study Materials Available</h1>
          <p className="text-sm text-[#77758A] max-w-md mx-auto">
            Upload your own notes or load the sample study kit first so EXAMORA AI can ground questions directly in your materials.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button variant="outline" onClick={onCancel}>
              Back to Overview
            </Button>
            <Button
              variant="primary"
              loading={loadingSamples}
              onClick={async () => {
                setLoadingSamples(true);
                try {
                  await loadSampleStudyKit();
                } finally {
                  setLoadingSamples(false);
                }
              }}
            >
              Load Sample Study Kit
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#17152A]">
          Create New Examination
        </h1>
        <p className="text-sm text-[#77758A] mt-1">
          Select source materials, target topics, Bloom&apos;s cognitive level, question formats, and time limit.
        </p>
      </div>

      {isGenerating ? (
        <Card padding="lg" className="text-center space-y-6">
          <div className="w-14 h-14 rounded-full border-4 border-[#EFEFFB] border-t-[#7655D9] animate-spin mx-auto" />
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#17152A]">
              Generating {difficulty.toUpperCase()} Examination
            </h2>
            <p className="text-sm text-[#77758A] max-w-md mx-auto">
              Synthesizing grounded questions and validating each item against your study chunks...
            </p>
          </div>
          <div className="max-w-sm mx-auto w-full bg-[#EFEFFB] rounded-full h-2 overflow-hidden">
            <div
              className="bg-[#7655D9] h-full rounded-full transition-all duration-300"
              style={{ width: `${generationProgress}%` }}
            />
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {generationError && (
            <StatusBanner
              tone="error"
              message={generationError}
              onDismiss={() => setGenerationError(null)}
            />
          )}

          {/* A. Select Material */}
          <Card padding="md" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#17152A]">01. Select Study Material</h2>
                <p className="text-xs text-[#77758A]">
                  Choose one or more indexed materials as source context
                </p>
              </div>
              <span className="text-xs text-[#77758A] font-mono tabular-nums">
                {selectedMaterialIds.length} selected
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {materials.map((mat) => {
                const isSelected = selectedMaterialIds.includes(mat.id);
                return (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() => toggleMaterial(mat.id)}
                    className={`p-4 rounded-xl border text-left transition-colors ${
                      isSelected
                        ? 'bg-[#F2EFFB] border-[#7655D9]'
                        : 'bg-white border-[#E5E3F1] hover:border-[#CFCBE4]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-sm text-[#17152A] truncate">
                        {mat.title}
                      </div>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        readOnly
                        className="w-4 h-4 rounded accent-[#7655D9] mt-0.5 shrink-0"
                      />
                    </div>
                    <div className="text-xs text-[#77758A] mt-1 line-clamp-1">{mat.summary}</div>
                    <div className="mt-2 text-xs text-[#35216B] font-medium tabular-nums">
                      {mat.stats.topicCount} Topics · {mat.stats.subtopicCount} Subtopics
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* B. Select Topics */}
          <Card padding="md" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#17152A]">02. Select Topics to Cover</h2>
                <p className="text-xs text-[#77758A]">
                  Questions are restricted strictly to selected topics
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={testAllTopics ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => {
                    setTestAllTopics(true);
                    setSelectedTopicNames(availableTopics);
                  }}
                >
                  All Topics ({availableTopics.length})
                </Button>
                <Button
                  variant={!testAllTopics ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setTestAllTopics(false)}
                >
                  Choose Specific
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {availableTopics.map((topicName) => {
                const isSelected = testAllTopics || selectedTopicNames.includes(topicName);
                return (
                  <button
                    key={topicName}
                    type="button"
                    onClick={() => toggleTopic(topicName)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors inline-flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#F2EFFB] border-[#7655D9] text-[#35216B]'
                        : 'bg-white border-[#E5E3F1] text-[#77758A] hover:text-[#17152A]'
                    }`}
                  >
                    <span>{topicName}</span>
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#7655D9]" />}
                  </button>
                );
              })}
            </div>
          </Card>

          {/* C. Number of Questions */}
          <Card padding="md" className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#17152A]">03. Number of Questions</h2>
              <p className="text-xs text-[#77758A]">
                Pick a preset count or enter a custom quantity (1–60)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {[5, 10, 20, 30, 50].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    setQuestionCount(num);
                    setCustomQuestionCount('');
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors tabular-nums ${
                    questionCount === num && !customQuestionCount
                      ? 'bg-[#7655D9] text-white border-[#7655D9]'
                      : 'bg-white text-[#17152A] border-[#DCD9EB] hover:border-[#7655D9]'
                  }`}
                >
                  {num} Questions
                </button>
              ))}

              <input
                type="number"
                min="1"
                max="60"
                placeholder="Custom"
                value={customQuestionCount}
                onChange={(e) => setCustomQuestionCount(e.target.value)}
                className={`${inputBaseClass} w-24 text-center py-2 font-mono tabular-nums`}
              />
            </div>
          </Card>

          {/* D. Cognitive Difficulty */}
          <Card padding="md" className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#17152A]">
                04. Cognitive Difficulty Level
              </h2>
              <p className="text-xs text-[#77758A]">
                Aligned with Bloom&apos;s Taxonomy cognitive tiers
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  id: 'easy' as const,
                  title: 'Easy',
                  tier: 'Recall',
                  desc: 'Direct definitions, facts, formulas, and single-step recognition.',
                },
                {
                  id: 'medium' as const,
                  title: 'Medium',
                  tier: 'Application',
                  desc: 'Conceptual comprehension, mechanisms, and cause-and-effect.',
                },
                {
                  id: 'hard' as const,
                  title: 'Hard',
                  tier: 'Analysis',
                  desc: 'Multi-step problem solving, edge conditions, and model comparison.',
                },
                {
                  id: 'expert' as const,
                  title: 'Expert',
                  tier: 'Synthesis',
                  desc: 'Deep cross-topic synthesis and complex scenario evaluation.',
                },
              ].map((item) => {
                const active = difficulty === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDifficulty(item.id)}
                    className={`p-4 rounded-xl border text-left transition-colors ${
                      active
                        ? 'bg-[#F2EFFB] border-[#7655D9]'
                        : 'bg-white border-[#E5E3F1] hover:border-[#CFCBE4]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-sm text-[#35216B]">{item.title}</span>
                      <span className="text-xs font-medium text-[#7655D9]">{item.tier}</span>
                    </div>
                    <p className="text-xs text-[#77758A] leading-relaxed">{item.desc}</p>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* E. Question Formats */}
          <Card padding="md" className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#17152A]">05. Question Formats</h2>
              <p className="text-xs text-[#77758A]">Select one or more modalities</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  type: 'multiple_choice' as const,
                  title: 'Multiple Choice',
                  desc: '4 options with plausible distractors',
                },
                {
                  type: 'true_false' as const,
                  title: 'True or False',
                  desc: 'Binary conceptual verification',
                },
                {
                  type: 'short_answer' as const,
                  title: 'Short Answer',
                  desc: 'Semantic evaluation by meaning',
                },
              ].map((qt) => {
                const active = selectedQuestionTypes.includes(qt.type);
                return (
                  <button
                    key={qt.type}
                    type="button"
                    onClick={() => toggleQuestionType(qt.type)}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      active
                        ? 'bg-[#F2EFFB] border-[#7655D9]'
                        : 'bg-white border-[#E5E3F1] hover:border-[#CFCBE4]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-sm text-[#17152A]">{qt.title}</span>
                      <input
                        type="checkbox"
                        checked={active}
                        readOnly
                        className="w-4 h-4 rounded accent-[#7655D9]"
                      />
                    </div>
                    <p className="text-xs text-[#77758A]">{qt.desc}</p>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* F. Timer */}
          <Card padding="md" className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#17152A]">06. Examination Timer</h2>
              <p className="text-xs text-[#77758A]">
                Includes 5-minute and 1-minute countdown warnings with auto-submission
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {[
                { label: 'No Timer', min: 0 },
                { label: '5m', min: 5 },
                { label: '10m', min: 10 },
                { label: '15m', min: 15 },
                { label: '30m', min: 30 },
                { label: '45m', min: 45 },
                { label: '60m', min: 60 },
              ].map((t) => (
                <button
                  key={t.min}
                  type="button"
                  onClick={() => {
                    setTimeLimitMinutes(t.min);
                    setCustomTimeLimit('');
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors tabular-nums ${
                    timeLimitMinutes === t.min && !customTimeLimit
                      ? 'bg-[#7655D9] text-white border-[#7655D9]'
                      : 'bg-white text-[#17152A] border-[#DCD9EB] hover:border-[#7655D9]'
                  }`}
                >
                  {t.label}
                </button>
              ))}

              <input
                type="number"
                min="1"
                max="180"
                placeholder="Min"
                value={customTimeLimit}
                onChange={(e) => setCustomTimeLimit(e.target.value)}
                className={`${inputBaseClass} w-20 text-center py-2 text-xs font-mono tabular-nums`}
              />
            </div>
          </Card>

          {/* Launch Row */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
            <Button id="generate-exam-btn" variant="primary" size="lg" onClick={handleGenerateExam}>
              <Sparkles className="w-4 h-4" />
              <span>Generate &amp; Begin Exam</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

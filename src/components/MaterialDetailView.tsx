import React, { useState } from 'react';
import {
  FileText,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Sparkles,
  PlusCircle,
  ArrowLeft,
  Trash2,
  BookmarkCheck,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card, ConfirmDialog } from './ui/DesignPrimitives';

interface MaterialDetailViewProps {
  materialId: string;
  onBack: () => void;
  onCreateExam: (materialId: string, preselectedTopics?: string[]) => void;
}

export const MaterialDetailView: React.FC<MaterialDetailViewProps> = ({
  materialId,
  onBack,
  onCreateExam,
}) => {
  const { getMaterialById, deleteMaterial } = useApp();
  const material = getMaterialById(materialId);

  const [expandedTopicIds, setExpandedTopicIds] = useState<string[]>(() => {
    return material?.topics.map((t) => t.id) || [];
  });
  const [selectedTopicNames, setSelectedTopicNames] = useState<string[]>(() => {
    return material?.topics.map((t) => t.name) || [];
  });
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  if (!material) {
    return (
      <Card padding="lg" className="text-center space-y-4">
        <FileText className="w-10 h-10 text-[#77758A] mx-auto" />
        <h2 className="text-lg font-bold text-[#17152A]">Study Material Not Found</h2>
        <Button variant="outline" onClick={onBack}>
          Return to Materials
        </Button>
      </Card>
    );
  }

  const toggleExpand = (id: string) => {
    setExpandedTopicIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleTopicSelection = (name: string) => {
    setSelectedTopicNames((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleStartExamWithTopics = () => {
    onCreateExam(material.id, selectedTopicNames.length > 0 ? selectedTopicNames : undefined);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Top Action Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#77758A] hover:text-[#35216B]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Library</span>
        </button>

        <div className="flex items-center gap-2.5">
          <Button variant="ghost" size="sm" onClick={() => setConfirmDeleteOpen(true)}>
            <Trash2 className="w-4 h-4 text-[#DC2626]" />
            <span>Delete</span>
          </Button>
          <Button
            id="configure-exam-from-material-btn"
            variant="primary"
            onClick={handleStartExamWithTopics}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Generate Exam ({selectedTopicNames.length} Topics)</span>
          </Button>
        </div>
      </div>

      {/* Overview Header Card */}
      <Card padding="lg" className="space-y-6">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#77758A]">
            <span className="font-semibold uppercase text-[#7655D9]">
              {material.fileType} Document
            </span>
            <span aria-hidden="true">·</span>
            <span>Uploaded {new Date(material.uploadDate).toLocaleDateString()}</span>
            {material.qualityStatus?.isReadable && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#059669] font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Indexed ({(material.qualityStatus.confidenceScore * 100).toFixed(0)}% confidence)
                </span>
              </>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#17152A]">
            {material.title}
          </h1>

          <p className="text-sm text-[#77758A] leading-relaxed max-w-4xl">
            {material.summary}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-[#E5E3F1] tabular-nums">
          <div>
            <div className="text-xs text-[#77758A]">Main Topics</div>
            <div className="text-xl font-bold font-mono text-[#17152A] mt-0.5">
              {material.stats.topicCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#77758A]">Subtopics</div>
            <div className="text-xl font-bold font-mono text-[#7655D9] mt-0.5">
              {material.stats.subtopicCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#77758A]">Core Concepts</div>
            <div className="text-xl font-bold font-mono text-[#059669] mt-0.5">
              {material.stats.conceptCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#77758A]">Est. Study Time</div>
            <div className="text-xl font-bold font-mono text-[#35216B] mt-0.5">
              ~{material.stats.estimatedStudyMinutes}m
            </div>
          </div>
        </div>
      </Card>

      {/* Learning Objectives */}
      {material.learningObjectives && material.learningObjectives.length > 0 && (
        <Card padding="md" className="space-y-4">
          <div className="flex items-center gap-2 text-[#35216B]">
            <BookmarkCheck className="w-4 h-4 text-[#7655D9]" />
            <h2 className="text-base font-bold text-[#17152A]">Identified Learning Objectives</h2>
          </div>
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-[#17152A]">
            {material.learningObjectives.map((obj, i) => (
              <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                <span className="font-mono font-bold text-[#7655D9] shrink-0">
                  {String(i + 1).padStart(2, '0')}.
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ol>
        </Card>
      )}

      {/* Topics Accordion */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#17152A]">
              Knowledge Structure &amp; Topics
            </h2>
            <p className="text-xs text-[#77758A]">
              {selectedTopicNames.length} of {material.topics.length} selected for exam generation
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedTopicNames(material.topics.map((t) => t.name))}
            >
              Select All
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setSelectedTopicNames([])}>
              Deselect All
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          {material.topics.map((topic, idx) => {
            const isExpanded = expandedTopicIds.includes(topic.id);
            const isSelected = selectedTopicNames.includes(topic.name);

            return (
              <Card
                key={topic.id}
                padding="none"
                className={isSelected ? 'border-[#7655D9]' : 'border-[#E5E3F1] opacity-85'}
              >
                <div className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleTopicSelection(topic.name)}
                      className="w-4 h-4 rounded accent-[#7655D9] cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => toggleExpand(topic.id)}
                      className="min-w-0 flex-1 text-left flex items-center gap-3"
                    >
                      <span className="w-6 h-6 rounded-md bg-[#F2EFFB] text-[#35216B] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-sm text-[#17152A] truncate">
                          {topic.name}{' '}
                          <span className="text-xs font-normal text-[#77758A]">
                            ({topic.subtopics?.length || 0} subtopics)
                          </span>
                        </div>
                        <p className="text-xs text-[#77758A] truncate mt-0.5">{topic.description}</p>
                      </div>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleExpand(topic.id)}
                    className="p-1.5 rounded-lg text-[#77758A] hover:text-[#17152A] hover:bg-[#F7F7FC]"
                    aria-label={isExpanded ? 'Collapse topic' : 'Expand topic'}
                  >
                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-3 border-t border-[#E5E3F1] bg-[#F7F7FC]/60 space-y-3 text-xs">
                    {topic.subtopics && topic.subtopics.length > 0 && (
                      <div>
                        <div className="font-semibold text-[#35216B] mb-1">Subtopics</div>
                        <p className="text-[#77758A] leading-relaxed">
                          {topic.subtopics.join(' · ')}
                        </p>
                      </div>
                    )}

                    {topic.keyConcepts && topic.keyConcepts.length > 0 && (
                      <div>
                        <div className="font-semibold text-[#35216B] mb-1">Core Concepts</div>
                        <ul className="space-y-1 text-[#17152A] list-disc pl-4">
                          {topic.keyConcepts.map((concept, cIdx) => (
                            <li key={cIdx} className="leading-relaxed">
                              {concept}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {topic.definitions && topic.definitions.length > 0 && (
                      <div>
                        <div className="font-semibold text-[#35216B] mb-1.5">Key Definitions</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {topic.definitions.map((def, dIdx) => (
                            <div key={dIdx} className="bg-white p-2.5 rounded-lg border border-[#E5E3F1]">
                              <span className="font-semibold text-[#17152A]">{def.term}: </span>
                              <span className="text-[#77758A]">{def.definition}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      {/* Grounding Knowledge Base Chunks */}
      {material.contentChunks && material.contentChunks.length > 0 && (
        <Card padding="md" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#27B9D6]" />
              <h2 className="text-base font-bold text-[#17152A]">
                Indexed Grounding Chunks ({material.contentChunks.length})
              </h2>
            </div>
            <span className="text-xs text-[#77758A]">
              {material.facts?.length || 0} verified facts indexed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {material.contentChunks.map((chunk, cIdx) => (
              <div
                key={chunk.chunkId || cIdx}
                className="p-3.5 rounded-lg bg-[#F7F7FC] border border-[#E5E3F1] space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#35216B] truncate">
                    {chunk.sourceReference || chunk.topic || `Chunk ${cIdx + 1}`}
                  </span>
                  <span className="font-mono text-[11px] text-[#77758A]">#{chunk.chunkId}</span>
                </div>
                <p className="text-[#17152A] line-clamp-3 leading-relaxed">{chunk.content}</p>
                {chunk.keyTerms && chunk.keyTerms.length > 0 && (
                  <div className="text-[11px] text-[#77758A] pt-1">
                    {chunk.keyTerms.join(' · ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Bottom Action Banner */}
      <Card padding="md" className="bg-[#35216B] text-white border-[#35216B]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="font-bold text-base">Ready to test your knowledge?</div>
            <div className="text-xs text-white/80 mt-0.5">
              Synthesize a tailored examination covering {selectedTopicNames.length} selected topic(s).
            </div>
          </div>
          <Button variant="accent" onClick={handleStartExamWithTopics}>
            <Sparkles className="w-4 h-4" />
            <span>Launch Exam Configuration</span>
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete Study Material?"
        description="This removes the material and its indexed concepts from your account."
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          deleteMaterial(material.id);
          setConfirmDeleteOpen(false);
          onBack();
        }}
      />
    </div>
  );
};

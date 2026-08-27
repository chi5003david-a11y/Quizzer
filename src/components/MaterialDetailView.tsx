import React, { useState } from 'react';
import {
  FileText,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Sparkles,
  PlusCircle,
  Clock,
  BookOpen,
  ArrowLeft,
  Trash2,
  ListChecks,
  BookmarkCheck,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StudyMaterial, MaterialTopic } from '../types';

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

  if (!material) {
    return (
      <div className="text-center py-16 space-y-4">
        <FileText className="w-12 h-12 text-slate-600 mx-auto" />
        <h2 className="text-xl font-bold text-white">Study Material Not Found</h2>
        <button
          onClick={onBack}
          className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-sm font-semibold hover:bg-slate-700"
        >
          Return to Materials
        </button>
      </div>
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

  const selectAllTopics = () => {
    setSelectedTopicNames(material.topics.map((t) => t.name));
  };

  const deselectAllTopics = () => {
    setSelectedTopicNames([]);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to remove this study material?')) {
      deleteMaterial(material.id);
      onBack();
    }
  };

  const handleStartExamWithTopics = () => {
    onCreateExam(material.id, selectedTopicNames.length > 0 ? selectedTopicNames : undefined);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Navigation and Top Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Library</span>
        </button>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleDelete}
            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 transition-colors text-xs font-semibold flex items-center space-x-1"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Delete</span>
          </button>
          <button
            id="configure-exam-from-material-btn"
            onClick={handleStartExamWithTopics}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/30 flex items-center space-x-2 transition-all hover:scale-[1.02]"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Generate Exam ({selectedTopicNames.length} Topics)</span>
          </button>
        </div>
      </div>

      {/* Material Overview Header Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 text-white shadow-xl space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-indigo-500/20 text-indigo-300 font-bold uppercase text-[10px] tracking-wider border border-indigo-500/30">
              {material.fileType} Document
            </span>
            <span className="text-xs text-slate-400">
              Uploaded on {new Date(material.uploadDate).toLocaleDateString()}
            </span>
            {material.qualityStatus?.isReadable && (
              <span className="inline-flex items-center space-x-1 text-xs text-emerald-400 font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 className="w-3 h-3" />
                <span>Pedagogically Indexed ({(material.qualityStatus.confidenceScore * 100).toFixed(0)}% Confidence)</span>
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-serif text-white">
            {material.title}
          </h1>

          <p className="text-slate-300 text-sm leading-relaxed max-w-4xl">
            {material.summary}
          </p>
        </div>

        {/* Metric Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800">
          <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80">
            <div className="text-xs text-slate-400 font-medium">Main Topics</div>
            <div className="text-xl font-bold text-white mt-0.5">{material.stats.topicCount}</div>
          </div>
          <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80">
            <div className="text-xs text-slate-400 font-medium">Subtopics</div>
            <div className="text-xl font-bold text-indigo-300 mt-0.5">{material.stats.subtopicCount}</div>
          </div>
          <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80">
            <div className="text-xs text-slate-400 font-medium">Core Concepts</div>
            <div className="text-xl font-bold text-emerald-300 mt-0.5">{material.stats.conceptCount}</div>
          </div>
          <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80">
            <div className="text-xs text-slate-400 font-medium">Est. Exam Time</div>
            <div className="text-xl font-bold text-amber-300 mt-0.5">~{material.stats.estimatedStudyMinutes} min</div>
          </div>
        </div>
      </div>

      {/* Learning Objectives Box */}
      {material.learningObjectives && material.learningObjectives.length > 0 && (
        <div className="bg-slate-900/60 border border-slate-800/90 rounded-2xl p-6 space-y-3">
          <div className="flex items-center space-x-2 text-indigo-400">
            <BookmarkCheck className="w-5 h-5" />
            <h2 className="text-base font-bold text-white tracking-tight">
              Identified Learning Objectives
            </h2>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
            {material.learningObjectives.map((obj, i) => (
              <li
                key={i}
                className="flex items-start space-x-2 text-xs text-slate-300 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/60"
              >
                <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Topics & Subtopics Interactive Breakdown */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight font-serif flex items-center space-x-2">
              <span>Identified Knowledge Structure & Topics</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-sans font-medium">
                {selectedTopicNames.length} of {material.topics.length} selected for exam
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Select specific topics or test everything. AI will restrict question generation strictly to selected topics.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={selectAllTopics}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700"
            >
              Select All
            </button>
            <button
              onClick={deselectAllTopics}
              className="text-xs text-slate-400 hover:text-slate-300 font-medium px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700"
            >
              Deselect All
            </button>
          </div>
        </div>

        {/* Topics Accordion List */}
        <div className="space-y-3">
          {material.topics.map((topic, idx) => {
            const isExpanded = expandedTopicIds.includes(topic.id);
            const isSelected = selectedTopicNames.includes(topic.name);

            return (
              <div
                key={topic.id}
                className={`bg-slate-900 border rounded-xl transition-all overflow-hidden ${
                  isSelected ? 'border-indigo-500/50 shadow-sm' : 'border-slate-800 opacity-80'
                }`}
              >
                {/* Topic Header Row */}
                <div className="p-4 flex items-center justify-between gap-4 cursor-pointer select-none bg-slate-900/90 hover:bg-slate-850">
                  <div className="flex items-center space-x-3.5 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleTopicSelection(topic.name)}
                      onClick={(e) => e.stopPropagation()}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-900 bg-slate-950 border-slate-700 cursor-pointer"
                    />

                    <div
                      onClick={() => toggleExpand(topic.id)}
                      className="min-w-0 flex-1 flex items-center space-x-3"
                    >
                      <span className="w-6 h-6 rounded-lg bg-slate-800 text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-sm text-white flex items-center space-x-2">
                          <span className="truncate">{topic.name}</span>
                          <span className="text-[11px] text-slate-500 font-normal">
                            ({topic.subtopics?.length || 0} subtopics)
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 truncate mt-0.5">{topic.description}</p>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleExpand(topic.id)}
                    className="p-1 rounded text-slate-400 hover:text-white"
                  >
                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                </div>

                {/* Expanded Topic Details */}
                {isExpanded && (
                  <div className="p-4 bg-slate-950/60 border-t border-slate-800/80 space-y-4 text-xs">
                    {/* Subtopics List */}
                    {topic.subtopics && topic.subtopics.length > 0 && (
                      <div>
                        <div className="font-semibold uppercase tracking-wider text-indigo-400 text-[10px] mb-1.5">
                          Subtopics Covered
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {topic.subtopics.map((sub, sIdx) => (
                            <span
                              key={sIdx}
                              className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-medium"
                            >
                              • {sub}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Key Concepts */}
                    {topic.keyConcepts && topic.keyConcepts.length > 0 && (
                      <div>
                        <div className="font-semibold uppercase tracking-wider text-emerald-400 text-[10px] mb-1.5">
                          Core Concepts & Relationships
                        </div>
                        <ul className="space-y-1 text-slate-300">
                          {topic.keyConcepts.map((concept, cIdx) => (
                            <li key={cIdx} className="flex items-start space-x-2">
                              <span className="text-emerald-400">•</span>
                              <span className="leading-relaxed">{concept}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Definitions if present */}
                    {topic.definitions && topic.definitions.length > 0 && (
                      <div>
                        <div className="font-semibold uppercase tracking-wider text-amber-400 text-[10px] mb-1.5">
                          Key Definitions
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {topic.definitions.map((def, dIdx) => (
                            <div key={dIdx} className="p-2 rounded bg-slate-900 border border-slate-800">
                              <span className="font-bold text-slate-200">{def.term}: </span>
                              <span className="text-slate-400">{def.definition}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Knowledge Base Grounding Viewer */}
      {((material.contentChunks && material.contentChunks.length > 0) || (material.facts && material.facts.length > 0)) && (
        <div className="bg-slate-900/60 border border-slate-800/90 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-amber-400">
              <Zap className="w-5 h-5" />
              <h2 className="text-base font-bold text-white tracking-tight">
                Indexed Grounding Knowledge Base ({material.contentChunks?.length || 0} Chunks, {material.facts?.length || 0} Verified Facts)
              </h2>
            </div>
            <span className="text-[11px] text-amber-400/80 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20 font-medium">
              Strictly Used for Exam Generation
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {material.contentChunks?.map((chunk, cIdx) => (
              <div key={chunk.chunkId || cIdx} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-amber-300 text-[11px]">{chunk.sourceReference || chunk.topic || `Chunk ${cIdx + 1}`}</span>
                  <span className="text-[10px] text-slate-500 font-mono">#{chunk.chunkId}</span>
                </div>
                <p className="text-slate-300 text-xs line-clamp-3 leading-relaxed">
                  {chunk.content}
                </p>
                {chunk.keyTerms && chunk.keyTerms.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {chunk.keyTerms.map((e, eIdx) => (
                      <span key={eIdx} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                        {e}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Floating/Fixed CTA Banner */}
      <div className="rounded-2xl bg-indigo-950/70 border border-indigo-500/30 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="font-bold text-white text-base">Ready to test your knowledge?</div>
          <div className="text-xs text-indigo-300">
            AI will synthesize a tailored exam covering {selectedTopicNames.length} selected topic(s).
          </div>
        </div>
        <button
          onClick={handleStartExamWithTopics}
          className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/30 flex items-center space-x-2 transition-all shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>Launch Exam Configuration</span>
        </button>
      </div>
    </div>
  );
};

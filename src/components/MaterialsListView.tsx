import React, { useState } from 'react';
import {
  FileText,
  Search,
  Upload,
  PlusCircle,
  ChevronRight,
  BookOpen,
  CheckCircle2,
  Trash2,
  Filter,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface MaterialsListViewProps {
  onSelectMaterial: (materialId: string) => void;
  onOpenUpload: () => void;
  onCreateExamForMaterial: (materialId: string) => void;
}

export const MaterialsListView: React.FC<MaterialsListViewProps> = ({
  onSelectMaterial,
  onOpenUpload,
  onCreateExamForMaterial,
}) => {
  const { materials, deleteMaterial } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const filteredMaterials = materials.filter((mat) => {
    const matchesSearch =
      mat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mat.summary.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || mat.fileType === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif">
            Study Materials Library
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Access and manage your indexed PDFs, lecture notes, and study guides.
          </p>
        </div>

        <button
          onClick={onOpenUpload}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 flex items-center space-x-2 transition-all self-start sm:self-auto"
        >
          <Upload className="w-4 h-4" />
          <span>Upload New Material</span>
        </button>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-md">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search materials by title or concept..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">All File Types</option>
            <option value="pdf">PDF Documents</option>
            <option value="image">Scanned Notes / Images</option>
            <option value="text">Typed Notes</option>
          </select>
        </div>
      </div>

      {/* Materials Cards Grid */}
      {filteredMaterials.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center bg-slate-900/30">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">No materials found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto mb-5">
            {searchQuery
              ? 'Try adjusting your search query or clear filters.'
              : 'Upload your first study document or choose a sample to start.'}
          </p>
          <button
            onClick={onOpenUpload}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-md"
          >
            Upload Study Material
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMaterials.map((mat) => (
            <div
              key={mat.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 transition-all shadow-md flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                    {mat.fileType}
                  </span>
                  <button
                    onClick={() => {
                      if (window.confirm('Delete this material?')) {
                        deleteMaterial(mat.id);
                      }
                    }}
                    className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <h3
                    onClick={() => onSelectMaterial(mat.id)}
                    className="font-semibold text-base text-white group-hover:text-indigo-300 transition-colors cursor-pointer line-clamp-1"
                  >
                    {mat.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-3 leading-relaxed">
                    {mat.summary}
                  </p>
                </div>

                <div className="bg-slate-950/60 rounded-xl p-2.5 border border-slate-800/80 flex items-center justify-around text-[11px] text-slate-300">
                  <span>{mat.stats.topicCount} Topics</span>
                  <span>•</span>
                  <span>{mat.stats.subtopicCount} Subtopics</span>
                  <span>•</span>
                  <span>~{mat.stats.estimatedStudyMinutes}m</span>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                <button
                  onClick={() => onSelectMaterial(mat.id)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-all"
                >
                  Explore Topics
                </button>
                <button
                  onClick={() => onCreateExamForMaterial(mat.id)}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-all flex items-center space-x-1"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Create Exam</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

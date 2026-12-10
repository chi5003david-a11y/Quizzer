import React, { useState } from 'react';
import {
  Search,
  Upload,
  PlusCircle,
  BookOpen,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card, ConfirmDialog, inputBaseClass } from './ui/DesignPrimitives';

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
  const { materials, deleteMaterial, loadSampleStudyKit } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [loadingSamples, setLoadingSamples] = useState(false);

  const filteredMaterials = materials.filter((mat) => {
    const matchesSearch =
      mat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mat.summary.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || mat.fileType === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#17152A]">
            Study Materials Library
          </h1>
          <p className="text-sm text-[#77758A] mt-0.5">
            Access and manage your indexed PDFs, lecture notes, and study guides.
          </p>
        </div>

        <Button variant="primary" onClick={onOpenUpload}>
          <Upload className="w-4 h-4" />
          <span>Upload New Material</span>
        </Button>
      </div>

      {/* Search & Filter Bar */}
      <Card padding="sm" className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#77758A] absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search materials by title or concept..."
            className={`${inputBaseClass} pl-10 py-2`}
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by file type"
            className={`${inputBaseClass} py-2 w-auto`}
          >
            <option value="all">All File Types</option>
            <option value="pdf">PDF Documents</option>
            <option value="image">Scanned Notes / Images</option>
            <option value="text">Typed Notes</option>
          </select>
        </div>
      </Card>

      {/* Materials Cards Grid */}
      {filteredMaterials.length === 0 ? (
        <Card padding="lg" className="text-center border-dashed space-y-3">
          <BookOpen className="w-10 h-10 text-[#77758A] mx-auto" />
          <h3 className="text-base font-semibold text-[#17152A]">No materials found</h3>
          <p className="text-xs text-[#77758A] max-w-sm mx-auto">
            {searchQuery
              ? 'Try adjusting your search query or clear filters.'
              : 'Upload your first study document or load the sample kit to begin.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <Button variant="primary" size="sm" onClick={onOpenUpload}>
              Upload Study Material
            </Button>
            {materials.length === 0 && (
              <Button
                variant="outline"
                size="sm"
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
            )}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMaterials.map((mat) => (
            <Card
              key={mat.id}
              padding="md"
              className="hover:border-[#CFCBE4] transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#7655D9]">
                    {mat.fileType}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPendingDeleteId(mat.id)}
                    className="p-1.5 rounded-lg text-[#77758A] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                    aria-label={`Delete ${mat.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <h3
                    onClick={() => onSelectMaterial(mat.id)}
                    className="font-semibold text-base text-[#17152A] hover:text-[#7655D9] transition-colors cursor-pointer line-clamp-1"
                  >
                    {mat.title}
                  </h3>
                  <p className="text-xs text-[#77758A] line-clamp-3 leading-relaxed">
                    {mat.summary}
                  </p>
                </div>

                <div className="text-xs text-[#77758A] tabular-nums pt-1">
                  {mat.stats.topicCount} Topics · {mat.stats.subtopicCount} Subtopics · ~{mat.stats.estimatedStudyMinutes}m
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E3F1] flex items-center justify-between gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSelectMaterial(mat.id)}
                >
                  Explore Topics
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onCreateExamForMaterial(mat.id)}
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Create Exam</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDeleteId)}
        title="Delete Study Material?"
        description="This removes the indexed material and its extracted knowledge chunks from your account."
        confirmLabel="Delete Material"
        destructive
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => {
          if (pendingDeleteId) {
            deleteMaterial(pendingDeleteId);
          }
          setPendingDeleteId(null);
        }}
      />
    </div>
  );
};

import React, { useState, useRef } from 'react';
import {
  Upload,
  FileText,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  FileUp,
  FileCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authorizedFetch } from '../lib/apiClient';
import { StudyMaterial } from '../types';
import { Button, Card, StatusBanner, inputBaseClass } from './ui/DesignPrimitives';

interface UploadMaterialViewProps {
  onMaterialCreated: (materialId: string) => void;
  onCancel: () => void;
}

const ANALYSIS_STEPS = [
  { label: 'Uploading study material', detail: 'Securely receiving and encoding payload' },
  { label: 'Extracting document text', detail: 'Parsing typography, diagrams, and annotations' },
  { label: 'Understanding concepts & formulas', detail: 'Evaluating semantic relationships and definitions' },
  { label: 'Identifying topics & subtopics', detail: 'Constructing structured taxonomy' },
  { label: 'Building knowledge chunks', detail: 'Indexing verified facts for strict question grounding' },
  { label: 'Analysis complete', detail: 'Knowledge base ready for exam generation' },
];

export const UploadMaterialView: React.FC<UploadMaterialViewProps> = ({
  onMaterialCreated,
  onCancel,
}) => {
  const { addMaterial, firebaseUser } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeMode, setActiveMode] = useState<'upload' | 'text'>('upload');
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [typedTitle, setTypedTitle] = useState('');
  const [typedNotes, setTypedNotes] = useState('');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = (file: File) => {
    setSelectedFile(file);
    setAnalysisError(null);
    if (!typedTitle) {
      setTypedTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '));
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFileBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const loadPresetSample = (sampleType: 'physics' | 'neuro' | 'zoravian') => {
    if (sampleType === 'zoravian') {
      setTypedTitle('The Zoravian Learning Method (1987 Theoretical Framework)');
      setTypedNotes(`The Zoravian learning method was developed in 1987. It consists of three stages: Observation, Connection, and Reflection. The method uses a blue triangle as its learning symbol.

Section 1: Observation Stage
In the Observation stage, learners document raw phenomena without forming premature hypotheses. By recording unfiltered observations and resisting early conclusions, the learner avoids cognitive anchoring.

Section 2: Connection Stage
In the Connection stage, structural analogies are mapped between separate domains. The learner identifies isomorphic relationships and functional parallels across distinct knowledge systems.

Section 3: Reflection Stage
In the Reflection stage, cognitive synthesis transforms insights into enduring mental models. The learner consolidates conceptual frameworks, ensuring long-term retention and flexible problem-solving transfer.`);
      setActiveMode('text');
    } else if (sampleType === 'physics') {
      setTypedTitle('Quantum Mechanics & Wave-Particle Duality');
      setTypedNotes(`Lecture Notes: Quantum Physics Fundamentals
Topic 1: Wave-Particle Duality & De Broglie Wavelength
- Light exhibits both wave-like characteristics (interference, diffraction) and particle-like properties (photoelectric effect, Compton scattering).
- De Broglie proposed that matter also has wave properties: λ = h / p, where h is Planck's constant (6.626e-34 J*s) and p is momentum (p = mv).
- Davisson-Germer experiment proved electron diffraction through nickel crystal lattices.

Topic 2: Heisenberg Uncertainty Principle
- Fundamental quantum limit: Δx * Δp >= ħ / 2, where ħ = h / (2π).
- It is physically impossible to simultaneously measure both position and momentum of a quantum particle with arbitrary precision.
- Energy-time uncertainty: ΔE * Δt >= ħ / 2; accounts for virtual particle fluctuations in quantum vacuum.

Topic 3: Schrödinger Wave Equation
- Time-dependent Schrödinger equation: iħ ∂Ψ/∂t = ĤΨ, where Ĥ is the Hamiltonian operator.
- The wave function Ψ(x,t) itself is not directly measurable; |Ψ|^2 represents the probability density of finding the particle at coordinate x.
- Boundary conditions quantify energy levels, as demonstrated in the 1D Infinite Potential Well (Particle in a Box): En = (n^2 * π^2 * ħ^2) / (2 * m * L^2).

Topic 4: Quantum Tunneling & Superposition
- Quantum particles have a non-zero probability of traversing potential energy barriers higher than their classical kinetic energy.
- Real-world applications: Alpha radioactive decay, Scanning Tunneling Microscopes (STM), and nuclear fusion inside the Sun's core.`);
      setActiveMode('text');
    } else {
      setTypedTitle('Neurobiology: Action Potentials & Synaptic Transmission');
      setTypedNotes(`Course Module: Cellular Neurophysiology
Topic 1: Resting Membrane Potential & Ion Gradients
- Resting membrane potential of typical neurons is approximately -70 mV, established primarily by K+ leak channels and the Na+/K+ ATPase pump (3 Na+ out, 2 K+ in per ATP).
- High intracellular K+ concentration and high extracellular Na+ and Cl- concentrations.
- Equilibrium potential for individual ions calculated using the Nernst Equation: E_ion = (RT / zF) * ln([ion]_out / [ion]_in).

Topic 2: Action Potential Initiation & Propagation
- Threshold potential: Approximately -55 mV triggers voltage-gated Na+ channels to open rapidly.
- Depolarization phase: Massive influx of Na+ drives membrane potential to +30 mV.
- Repolarization phase: Voltage-gated Na+ channels inactivate, voltage-gated K+ channels open, allowing K+ efflux.
- Hyperpolarization (after-potential): K+ channels close slowly; absolute refractory period prevents backward propagation.
- Saltatory conduction: Myelin sheaths formed by Schwann cells (PNS) or Oligodendrocytes (CNS) allow action potentials to jump between Nodes of Ranvier.

Topic 3: Chemical Synapse & Neurotransmitter Dynamics
- Action potential arrives at axon terminal, activating voltage-gated Ca2+ channels.
- Ca2+ influx triggers SNARE-complex-mediated exocytosis of neurotransmitter vesicles into the synaptic cleft (~20nm gap).
- Ionotropic receptors mediate fast post-synaptic potentials (EPSP via glutamate/Na+, IPSP via GABA/Cl-).
- Termination of signal via enzymatic degradation (e.g. Acetylcholinesterase) or presynaptic reuptake transporters.`);
      setActiveMode('text');
    }
  };

  const handleStartAnalysis = async () => {
    if (activeMode === 'upload' && !selectedFile) {
      setAnalysisError('Please choose or drop a study document or image to analyze.');
      return;
    }
    if (activeMode === 'text' && !typedNotes.trim()) {
      setAnalysisError('Please enter or paste your study notes content.');
      return;
    }

    setIsAnalyzing(true);
    setCurrentStepIndex(0);
    setAnalysisError(null);

    const stepInterval = setInterval(() => {
      setCurrentStepIndex((prev) => (prev < ANALYSIS_STEPS.length - 2 ? prev + 1 : prev));
    }, 900);

    try {
      const payload: any = {
        titleHint: typedTitle || (selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, '') : 'Study Material'),
        fileName: selectedFile ? selectedFile.name : `${typedTitle || 'Study_Notes'}.txt`,
        fileType: selectedFile
          ? selectedFile.type.includes('pdf')
            ? 'pdf'
            : selectedFile.type.includes('image')
            ? 'image'
            : 'text'
          : 'text',
      };

      if (activeMode === 'text') {
        payload.textContent = typedNotes;
      } else if (fileBase64) {
        payload.base64Data = fileBase64;
        payload.mimeType = selectedFile?.type || 'application/pdf';
      }

      const res = await authorizedFetch('/api/materials/analyze', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      clearInterval(stepInterval);
      setCurrentStepIndex(ANALYSIS_STEPS.length - 1);

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || data.details || 'Analysis failed');
      }

      const newMaterial: StudyMaterial = {
        id: `mat_${Date.now()}`,
        userId: firebaseUser?.uid || 'guest',
        title: data.title || typedTitle || 'Analyzed Study Material',
        fileName: payload.fileName,
        fileType: payload.fileType,
        fileSize: selectedFile ? selectedFile.size : typedNotes.length,
        uploadDate: new Date().toISOString(),
        summary: data.summary,
        qualityStatus: data.qualityStatus || { isReadable: true, confidenceScore: 0.95 },
        stats: data.stats || {
          topicCount: data.topics?.length || 4,
          subtopicCount: 12,
          conceptCount: 30,
          estimatedStudyMinutes: 35,
          chunkCount: data.contentChunks?.length || 4,
        },
        topics: data.topics || [],
        learningObjectives: data.learningObjectives || [],
        rawExtractedText: data.rawExtractedText || typedNotes || data.summary || '',
        contentChunks: data.contentChunks || [],
        facts: data.facts || [],
        examples: data.examples || [],
        processes: data.processes || [],
        definitions: data.definitions || [],
        fileBase64Preview: fileBase64 || undefined,
      };

      await addMaterial(newMaterial);

      setTimeout(() => {
        setIsAnalyzing(false);
        onMaterialCreated(newMaterial.id);
      }, 600);
    } catch (err: any) {
      clearInterval(stepInterval);
      console.error('Error during AI analysis:', err);
      setIsAnalyzing(false);
      setAnalysisError(err.message || 'An error occurred during analysis. Please try again.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#17152A]">
            Upload Study Material
          </h1>
          <p className="text-sm text-[#77758A] mt-1 max-w-xl">
            Upload PDFs, lecture slides, scanned notes, or paste text. EXAMORA AI indexes core concepts before generating grounded exams.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>

      {isAnalyzing ? (
        <Card padding="lg" className="text-center space-y-6">
          <div className="w-14 h-14 rounded-full border-4 border-[#EFEFFB] border-t-[#7655D9] animate-spin mx-auto" />
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#17152A]">
              Indexing Your Study Material
            </h2>
            <p className="text-sm text-[#77758A] max-w-md mx-auto">
              Extracting topics, definitions, and verified facts to ensure every question stays grounded in your notes.
            </p>
          </div>

          <div className="max-w-md mx-auto space-y-2.5 text-left">
            {ANALYSIS_STEPS.map((step, idx) => {
              const isCompleted = idx < currentStepIndex;
              const isCurrent = idx === currentStepIndex;

              return (
                <div
                  key={idx}
                  className={`flex items-start gap-3 p-3 rounded-xl border ${
                    isCurrent
                      ? 'bg-[#F2EFFB] border-[#7655D9]'
                      : isCompleted
                      ? 'bg-[#F7F7FC] border-[#E5E3F1]'
                      : 'bg-white border-transparent opacity-45'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                    ) : isCurrent ? (
                      <div className="w-4 h-4 rounded-full border-2 border-[#7655D9] border-t-transparent animate-spin" />
                    ) : (
                      <span className="text-xs font-mono text-[#77758A]">{idx + 1}.</span>
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#17152A]">{step.label}</div>
                    <div className="text-xs text-[#77758A]">{step.detail}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : (
        <Card padding="lg" className="space-y-6">
          {/* Mode Switcher */}
          <div className="flex border-b border-[#E5E3F1] text-sm font-medium gap-4">
            <button
              id="upload-tab-file"
              type="button"
              onClick={() => setActiveMode('upload')}
              className={`pb-3 px-1 inline-flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
                activeMode === 'upload'
                  ? 'border-[#7655D9] text-[#35216B] font-semibold'
                  : 'border-transparent text-[#77758A] hover:text-[#17152A]'
              }`}
            >
              <FileUp className="w-4 h-4" />
              <span>Upload File (PDF, JPG, PNG)</span>
            </button>
            <button
              id="upload-tab-text"
              type="button"
              onClick={() => setActiveMode('text')}
              className={`pb-3 px-1 inline-flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
                activeMode === 'text'
                  ? 'border-[#7655D9] text-[#35216B] font-semibold'
                  : 'border-transparent text-[#77758A] hover:text-[#17152A]'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Paste or Type Notes</span>
            </button>
          </div>

          {/* Preset Sample Loader */}
          <div className="bg-[#F7F7FC] border border-[#E5E3F1] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-[#77758A]">
              Load a sample study guide to test material indexing:
            </span>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => loadPresetSample('zoravian')}>
                Zoravian Method (1987)
              </Button>
              <Button variant="outline" size="sm" onClick={() => loadPresetSample('physics')}>
                Quantum Physics
              </Button>
              <Button variant="outline" size="sm" onClick={() => loadPresetSample('neuro')}>
                Neurobiology
              </Button>
            </div>
          </div>

          {analysisError && (
            <StatusBanner
              tone="error"
              title="Analysis Notice"
              message={analysisError}
              onDismiss={() => setAnalysisError(null)}
            />
          )}

          {activeMode === 'upload' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#17152A] mb-1.5">
                  Material Title (optional)
                </label>
                <input
                  type="text"
                  value={typedTitle}
                  onChange={(e) => setTypedTitle(e.target.value)}
                  placeholder="e.g., Organic Chemistry Lecture 3"
                  className={inputBaseClass}
                />
              </div>

              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 sm:p-10 text-center cursor-pointer transition-colors ${
                  dragActive
                    ? 'border-[#7655D9] bg-[#F2EFFB]'
                    : selectedFile
                    ? 'border-[#059669] bg-[#ECFDF5]'
                    : 'border-[#DCD9EB] hover:border-[#7655D9] bg-[#F7F7FC]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,image/png,image/jpeg,image/jpg,.txt,.md"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {selectedFile ? (
                  <div className="space-y-2.5">
                    <div className="w-12 h-12 rounded-xl bg-white text-[#059669] border border-[#A7F3D0] flex items-center justify-center mx-auto">
                      <FileCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-[#17152A]">{selectedFile.name}</div>
                      <div className="text-xs text-[#77758A] mt-0.5 tabular-nums">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · Ready for indexing
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                        setFileBase64(null);
                      }}
                      className="text-xs text-[#7655D9] font-semibold hover:underline"
                    >
                      Choose a different file
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="w-12 h-12 rounded-xl bg-white text-[#7655D9] border border-[#E5E3F1] flex items-center justify-center mx-auto">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#17152A]">
                        Drag and drop your study material here
                      </p>
                      <p className="text-xs text-[#77758A] mt-1">
                        Supports PDF, JPG/PNG scanned notes, or TXT/MD files (up to 25MB)
                      </p>
                    </div>
                    <span className="inline-block px-4 py-2 rounded-lg bg-white border border-[#DCD9EB] text-xs font-semibold text-[#35216B]">
                      Browse Files
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeMode === 'text' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#17152A] mb-1.5">
                  Material Title
                </label>
                <input
                  type="text"
                  value={typedTitle}
                  onChange={(e) => setTypedTitle(e.target.value)}
                  placeholder="e.g., Cellular Respiration & Molecular Genetics"
                  className={inputBaseClass}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#17152A]">
                    Paste Lecture Notes or Study Guide
                  </label>
                  <span className="text-xs text-[#77758A] font-mono tabular-nums">
                    {typedNotes.length} chars
                  </span>
                </div>
                <textarea
                  rows={10}
                  value={typedNotes}
                  onChange={(e) => setTypedNotes(e.target.value)}
                  placeholder="Paste your study notes, formulas, definitions, and concepts here..."
                  className={`${inputBaseClass} font-mono text-xs leading-relaxed`}
                />
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[#E5E3F1] flex items-center justify-end gap-3">
            <Button variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
            <Button
              id="start-ai-analysis-btn"
              variant="primary"
              disabled={activeMode === 'upload' ? !selectedFile : !typedNotes.trim()}
              onClick={handleStartAnalysis}
            >
              <Sparkles className="w-4 h-4" />
              <span>Analyze Material</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

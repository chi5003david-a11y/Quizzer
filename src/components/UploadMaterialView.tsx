import React, { useState, useRef } from 'react';
import {
  Upload,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Layers,
  FileUp,
  BrainCircuit,
  HelpCircle,
  FileCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StudyMaterial } from '../types';

interface UploadMaterialViewProps {
  onMaterialCreated: (materialId: string) => void;
  onCancel: () => void;
}

const ANALYSIS_STEPS = [
  { label: 'Uploading study material...', detail: 'Securely receiving and encoding file payload' },
  { label: 'Reading document & extracting text...', detail: 'Parsing typography, diagrams, annotations, and OCR' },
  { label: 'Understanding concepts & formulas...', detail: 'Evaluating semantic relationships, definitions, and rules' },
  { label: 'Identifying main topics & subtopics...', detail: 'Constructing pedagogical taxonomy and hierarchy' },
  { label: 'Building knowledge structure...', detail: 'Extracting Bloom’s taxonomy learning objectives and review bounds' },
  { label: 'Analysis complete.', detail: 'Knowledge graph assembled and ready for examination' },
];

export const UploadMaterialView: React.FC<UploadMaterialViewProps> = ({
  onMaterialCreated,
  onCancel,
}) => {
  const { addMaterial } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeMode, setActiveMode] = useState<'upload' | 'text'>('upload');
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [typedTitle, setTypedTitle] = useState('');
  const [typedNotes, setTypedNotes] = useState('');

  // AI Progress State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Drag & drop handlers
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
      // Auto-populate clean title
      setTypedTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '));
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFileBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Quick Preset Sample Loader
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

  // Run AI Analysis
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

    // Step simulation interval for visual transparency
    const stepInterval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev < ANALYSIS_STEPS.length - 2) {
          return prev + 1;
        }
        return prev;
      });
    }, 900);

    try {
      const payload: any = {
        titleHint: typedTitle || (selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, '') : 'Study Material'),
        fileName: selectedFile ? selectedFile.name : `${typedTitle || 'Study_Notes'}.txt`,
        fileType: selectedFile ? (selectedFile.type.includes('pdf') ? 'pdf' : selectedFile.type.includes('image') ? 'image' : 'text') : 'text',
      };

      if (activeMode === 'text') {
        payload.textContent = typedNotes;
      } else if (fileBase64) {
        payload.base64Data = fileBase64;
        payload.mimeType = selectedFile?.type || 'application/pdf';
      }

      const res = await fetch('/api/materials/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      clearInterval(stepInterval);
      setCurrentStepIndex(ANALYSIS_STEPS.length - 1);

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || data.details || 'Analysis failed');
      }

      const newMaterial: StudyMaterial = {
        id: `mat_${Date.now()}`,
        userId: 'usr_joshua_1',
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

      addMaterial(newMaterial);

      // Brief delay so user sees "Analysis complete"
      setTimeout(() => {
        setIsAnalyzing(false);
        onMaterialCreated(newMaterial.id);
      }, 700);
    } catch (err: any) {
      clearInterval(stepInterval);
      console.error('Error during AI analysis:', err);
      setIsAnalyzing(false);
      setAnalysisError(err.message || 'An error occurred during AI analysis. Please try again.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold mb-2">
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>AI Knowledge Ingestion</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif">
            Upload Study Material
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-xl">
            Upload PDFs, lecture slides, scanned handwritten notebooks, or typed notes. Our AI analyzes and indexes the core concepts before generating custom exams.
          </p>
        </div>
        <button
          onClick={onCancel}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          Cancel
        </button>
      </div>

      {/* Progress Experience Overlay / Card when Analyzing */}
      {isAnalyzing ? (
        <div className="rounded-2xl bg-slate-900 border border-indigo-500/40 p-8 sm:p-12 text-center space-y-8 shadow-2xl shadow-indigo-950/50 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-80 h-80 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

          {/* Animated Spinner Icon */}
          <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
            <Sparkles className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white font-serif tracking-tight">
              Examora AI is Analyzing Your Material
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
              Extracting topics, key definitions, formulas, and cognitive hierarchy to ensure questions test your material accurately.
            </p>
          </div>

          {/* Transparent Multi-Stage Step Tracker */}
          <div className="max-w-md mx-auto space-y-3 text-left">
            {ANALYSIS_STEPS.map((step, idx) => {
              const isCompleted = idx < currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              const isPending = idx > currentStepIndex;

              return (
                <div
                  key={idx}
                  className={`flex items-start space-x-3 p-3 rounded-xl border transition-all ${
                    isCurrent
                      ? 'bg-indigo-950/60 border-indigo-500/50 shadow-sm'
                      : isCompleted
                      ? 'bg-slate-950/40 border-slate-800/80 text-slate-400'
                      : 'bg-transparent border-transparent opacity-40'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : isCurrent ? (
                      <div className="w-5 h-5 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border border-slate-700 bg-slate-800 flex items-center justify-center text-[10px] text-slate-500">
                        {idx + 1}
                      </div>
                    )}
                  </div>
                  <div>
                    <div
                      className={`text-sm font-semibold ${
                        isCurrent ? 'text-indigo-300' : isCompleted ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {step.label}
                    </div>
                    <div className="text-xs text-slate-500">{step.detail}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Main Ingestion Form */
        <div className="space-y-6">
          {/* Mode Switcher Tabs */}
          <div className="flex border-b border-slate-800 text-sm font-medium">
            <button
              id="upload-tab-file"
              onClick={() => setActiveMode('upload')}
              className={`pb-3 px-4 flex items-center space-x-2 border-b-2 transition-all ${
                activeMode === 'upload'
                  ? 'border-indigo-500 text-indigo-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileUp className="w-4 h-4" />
              <span>Upload Document / Image (PDF, JPG, PNG)</span>
            </button>
            <button
              id="upload-tab-text"
              onClick={() => setActiveMode('text')}
              className={`pb-3 px-4 flex items-center space-x-2 border-b-2 transition-all ${
                activeMode === 'text'
                  ? 'border-indigo-500 text-indigo-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Paste / Type Notes</span>
            </button>
          </div>

          {/* Quick Preset Fillers */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-300 flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>
                Want to test immediately? Load sample lecture materials in one click:
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => loadPresetSample('zoravian')}
                className="px-2.5 py-1.5 rounded-lg bg-indigo-950/60 hover:bg-indigo-900 text-indigo-300 hover:text-white text-xs font-semibold border border-indigo-500/40 transition-all flex items-center space-x-1"
              >
                <span>⭐ Zoravian Method (1987 Verification)</span>
              </button>
              <button
                type="button"
                onClick={() => loadPresetSample('physics')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-900/50 text-slate-300 hover:text-indigo-200 text-xs font-medium border border-slate-700 transition-all"
              >
                Quantum Physics
              </button>
              <button
                type="button"
                onClick={() => loadPresetSample('neuro')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-900/50 text-slate-300 hover:text-indigo-200 text-xs font-medium border border-slate-700 transition-all"
              >
                Neurobiology
              </button>
            </div>
          </div>

          {/* Error Banner */}
          {analysisError && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start space-x-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <div>
                <p className="font-semibold text-rose-200">Analysis Notice</p>
                <p className="mt-0.5">{analysisError}</p>
              </div>
            </div>
          )}

          {/* File Upload Mode */}
          {activeMode === 'upload' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Material Title (Optional - AI will suggest if left blank)
                </label>
                <input
                  type="text"
                  value={typedTitle}
                  onChange={(e) => setTypedTitle(e.target.value)}
                  placeholder="e.g., Organic Chemistry Midterm Lecture 3"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>

              {/* Drag & Drop Area */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
                  dragActive
                    ? 'border-indigo-500 bg-indigo-950/30 scale-[1.01]'
                    : selectedFile
                    ? 'border-emerald-500/60 bg-emerald-950/10'
                    : 'border-slate-700 hover:border-indigo-500/70 bg-slate-900/40 hover:bg-slate-900/80'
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
                  <div className="space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
                      <FileCheck className="w-7 h-7" />
                    </div>
                    <div>
                      <div className="font-semibold text-base text-white">{selectedFile.name}</div>
                      <div className="text-xs text-slate-400 mt-1">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for AI Topic Extraction
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                        setFileBase64(null);
                      }}
                      className="text-xs text-slate-400 hover:text-rose-400 font-medium underline"
                    >
                      Choose a different file
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto">
                      <Upload className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-white">
                        Drag and drop your study material here
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Supports PDF documents, images of handwritten notes (JPG/PNG), scanned notebooks, or text files (Max 25MB)
                      </p>
                    </div>
                    <div className="pt-2">
                      <span className="inline-block px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-indigo-300 border border-slate-700 shadow-sm transition-all">
                        Browse Files
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Text Input Mode */}
          {activeMode === 'text' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Material Title
                </label>
                <input
                  type="text"
                  value={typedTitle}
                  onChange={(e) => setTypedTitle(e.target.value)}
                  placeholder="e.g., Cellular Respiration & Molecular Genetics"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    Paste Lecture Notes, Excerpts, or Study Guide
                  </label>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {typedNotes.length} characters
                  </span>
                </div>
                <textarea
                  rows={10}
                  value={typedNotes}
                  onChange={(e) => setTypedNotes(e.target.value)}
                  placeholder="Paste your study notes, formulas, lecture transcript, definitions, and concepts here..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-xs leading-relaxed transition-all"
                />
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              id="start-ai-analysis-btn"
              type="button"
              onClick={handleStartAnalysis}
              disabled={activeMode === 'upload' ? !selectedFile : !typedNotes.trim()}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 flex items-center space-x-2 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>Start AI Material Analysis</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

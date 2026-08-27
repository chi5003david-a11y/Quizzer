import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { AuthModal } from './components/AuthModal';
import { DashboardView } from './components/DashboardView';
import { MaterialsListView } from './components/MaterialsListView';
import { MaterialDetailView } from './components/MaterialDetailView';
import { UploadMaterialView } from './components/UploadMaterialView';
import { CreateExamView } from './components/CreateExamView';
import { ExamInterfaceView } from './components/ExamInterfaceView';
import { ExamResultsView } from './components/ExamResultsView';
import { QuestionReviewView } from './components/QuestionReviewView';
import { ExamHistoryView } from './components/ExamHistoryView';
import { LearningProfileView } from './components/LearningProfileView';
import { ExamAttempt } from './types';

function MainApp() {
  const {
    activeExam,
    setActiveExam,
    activeAttempt,
    setActiveAttempt,
    generateWeakTopicExam,
    retakeExam,
  } = useApp();

  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);
  const [selectedMaterialTopics, setSelectedMaterialTopics] = useState<string[] | undefined>(undefined);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // Tab navigation dispatcher
  const handleNavigate = (tab: string, extraId?: string) => {
    if (activeExam && tab !== 'active-exam') {
      if (!window.confirm('You have an active exam in progress. Leaving will pause your session. Do you wish to proceed?')) {
        return;
      }
    }

    if (extraId && tab === 'material-detail') {
      setSelectedMaterialId(extraId);
    }
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Launch exam creation from a material
  const handleCreateExamFromMaterial = (materialId: string, topics?: string[]) => {
    setSelectedMaterialId(materialId);
    setSelectedMaterialTopics(topics);
    setCurrentTab('create-exam');
  };

  // Exam submitted
  const handleExamSubmitted = (attempt: ExamAttempt) => {
    setActiveExam(null);
    setActiveAttempt(attempt);
    setCurrentTab('results');
  };

  // Retake exam
  const handleRetakeExam = async (attempt: ExamAttempt) => {
    const exam = await retakeExam(attempt);
    if (exam) {
      setCurrentTab('active-exam');
    }
  };

  // Practice Weak Topics
  const handlePracticeWeak = async (attempt: ExamAttempt) => {
    const exam = await generateWeakTopicExam(attempt);
    if (exam) {
      setCurrentTab('active-exam');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={handleNavigate}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Main Page Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Upload Modal / View */}
        {isUploadOpen ? (
          <UploadMaterialView
            onMaterialCreated={(newId) => {
              setIsUploadOpen(false);
              setSelectedMaterialId(newId);
              setCurrentTab('material-detail');
            }}
            onCancel={() => setIsUploadOpen(false)}
          />
        ) : (
          <>
            {/* 1. Dashboard View */}
            {currentTab === 'dashboard' && (
              <DashboardView
                onNavigate={handleNavigate}
                onOpenUpload={() => setIsUploadOpen(true)}
              />
            )}

            {/* 2. Materials Library List */}
            {currentTab === 'materials' && (
              <MaterialsListView
                onSelectMaterial={(id) => {
                  setSelectedMaterialId(id);
                  setCurrentTab('material-detail');
                }}
                onOpenUpload={() => setIsUploadOpen(true)}
                onCreateExamForMaterial={(id) => {
                  setSelectedMaterialId(id);
                  setCurrentTab('create-exam');
                }}
              />
            )}

            {/* 3. Material Detail & Topics Explorer */}
            {currentTab === 'material-detail' && selectedMaterialId && (
              <MaterialDetailView
                materialId={selectedMaterialId}
                onBack={() => setCurrentTab('materials')}
                onCreateExam={(matId, topics) => {
                  handleCreateExamFromMaterial(matId, topics);
                }}
              />
            )}

            {/* 4. Create Exam Configuration */}
            {currentTab === 'create-exam' && (
              <CreateExamView
                initialMaterialId={selectedMaterialId || undefined}
                initialSelectedTopics={selectedMaterialTopics}
                onExamStarted={() => {
                  setCurrentTab('active-exam');
                }}
                onCancel={() => setCurrentTab('dashboard')}
              />
            )}

            {/* 5. Timed Exam Taking Interface */}
            {currentTab === 'active-exam' && activeExam && (
              <ExamInterfaceView
                exam={activeExam}
                onExamSubmitted={handleExamSubmitted}
                onExit={() => {
                  if (window.confirm('Are you sure you want to exit the exam? Your current progress will be lost.')) {
                    setActiveExam(null);
                    setCurrentTab('dashboard');
                  }
                }}
              />
            )}

            {/* 6. Graded Exam Results */}
            {currentTab === 'results' && activeAttempt && (
              <ExamResultsView
                attempt={activeAttempt}
                onReviewAnswers={() => setCurrentTab('review')}
                onRetake={() => handleRetakeExam(activeAttempt)}
                onPracticeWeakTopics={() => handlePracticeWeak(activeAttempt)}
                onDashboard={() => setCurrentTab('dashboard')}
              />
            )}

            {/* 7. Detailed Question Explanations & Misconception Review */}
            {currentTab === 'review' && activeAttempt && (
              <QuestionReviewView
                attempt={activeAttempt}
                onBack={() => setCurrentTab('results')}
              />
            )}

            {/* 8. Exam History & Records */}
            {currentTab === 'history' && (
              <ExamHistoryView
                onSelectAttempt={(att) => {
                  setActiveAttempt(att);
                  setCurrentTab('results');
                }}
                onRetake={(att) => handleRetakeExam(att)}
                onPracticeWeak={(att) => handlePracticeWeak(att)}
              />
            )}

            {/* 9. AI Learning Profile & Analytics */}
            {currentTab === 'profile' && (
              <LearningProfileView
                onCreateExam={() => setCurrentTab('create-exam')}
              />
            )}
          </>
        )}
      </main>

      {/* Auth Modal */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      {/* Subtle Footer */}
      {!activeExam && (
        <footer className="border-t border-slate-900 bg-slate-950/80 py-6 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-slate-400 font-serif">Examora AI</span>
              <span>•</span>
              <span>Intelligent Bloom&apos;s Taxonomy Assessment Engine</span>
            </div>
            <div>
              Grounded exclusively on student-uploaded study materials & notes.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}

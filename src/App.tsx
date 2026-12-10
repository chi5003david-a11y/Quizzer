import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthGateView, AuthScreenMode, EmailVerificationGate } from './components/auth/AuthGateView';
import { ProfileOnboardingView } from './components/profile/ProfileOnboardingView';
import { AccountProfileView } from './components/profile/AccountProfileView';
import { WorkspaceShell } from './components/layout/WorkspaceShell';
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
import { BrandLogo } from './components/ui/BrandLogo';
import { ConfirmDialog } from './components/ui/DesignPrimitives';
import { ExamAttempt } from './types';

function readInitialAuthAction(): { mode: AuthScreenMode; oobCode: string | null } {
  const params = new URLSearchParams(window.location.search);
  const actionMode = params.get('mode');
  const oobCode = params.get('oobCode');

  if (oobCode && actionMode === 'resetPassword') {
    return { mode: 'reset_confirm', oobCode };
  }
  if (oobCode && actionMode === 'verifyEmail') {
    return { mode: 'verify_action', oobCode };
  }
  return { mode: 'signin', oobCode: null };
}

function MainApp() {
  const {
    authReady,
    firebaseUser,
    userProfile,
    profileLoading,
    activeExam,
    setActiveExam,
    activeAttempt,
    setActiveAttempt,
    generateWeakTopicExam,
    retakeExam,
    refreshAuthAndSession,
    logout,
    redirectTarget,
    setRedirectTarget,
  } = useApp();

  const [authAction, setAuthAction] = useState(readInitialAuthAction);
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);
  const [selectedMaterialTopics, setSelectedMaterialTopics] = useState<string[] | undefined>(undefined);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const [pendingNavConfirmation, setPendingNavConfirmation] = useState<{
    tab: string;
    extraId?: string;
    isExitExam?: boolean;
  } | null>(null);

  const clearActionParams = () => {
    window.history.replaceState({}, '', window.location.pathname);
    setAuthAction({ mode: 'signin', oobCode: null });
  };

  // Preserve intended tab if unauthenticated user tried opening a protected route via hash/param
  useEffect(() => {
    const hashTab = window.location.hash.replace(/^#/, '');
    const allowedTabs = ['dashboard', 'materials', 'create-exam', 'history', 'profile', 'account-profile'];
    if (hashTab && allowedTabs.includes(hashTab)) {
      if (!firebaseUser) {
        setRedirectTarget(hashTab);
      } else if (firebaseUser.emailVerified && userProfile) {
        setCurrentTab(hashTab);
      }
    }
  }, [firebaseUser, userProfile]);

  // Apply post-login redirect once verified and onboarded
  useEffect(() => {
    if (firebaseUser && firebaseUser.emailVerified && userProfile && redirectTarget) {
      setCurrentTab(redirectTarget);
      setRedirectTarget(null);
    }
  }, [firebaseUser, userProfile, redirectTarget, setRedirectTarget]);

  // Loading Screen while resolving Firebase Auth & Profile
  if (!authReady || (firebaseUser && profileLoading && !userProfile)) {
    return (
      <div className="min-h-screen bg-[#F7F7FC] flex flex-col items-center justify-center p-6 gap-4">
        <BrandLogo size="lg" />
        <div className="w-7 h-7 rounded-full border-2 border-[#7655D9] border-t-transparent animate-spin" />
        <p className="text-xs text-[#77758A]">Loading your EXAMORA AI workspace...</p>
      </div>
    );
  }

  // Handle Firebase email action links (reset password / verify email) when explicitly present in URL
  if (authAction.oobCode) {
    return (
      <AuthGateView
        initialMode={authAction.mode}
        oobCode={authAction.oobCode}
        onActionParamsCleared={clearActionParams}
      />
    );
  }

  // Gate 1: Unauthenticated visitors see full-page Sign-In card
  if (!firebaseUser) {
    return <AuthGateView initialMode="signin" />;
  }

  // Gate 2: Email verification required for password accounts
  if (!firebaseUser.emailVerified) {
    return (
      <EmailVerificationGate
        email={firebaseUser.email || ''}
        onRefreshStatus={refreshAuthAndSession}
        onSignOut={logout}
      />
    );
  }

  // Gate 3: Two-step onboarding for new verified users without a profile record
  if (!userProfile) {
    return <ProfileOnboardingView />;
  }

  const executeNavigate = (tab: string, extraId?: string) => {
    setIsUploadOpen(false);
    if (extraId && tab === 'material-detail') {
      setSelectedMaterialId(extraId);
    }
    setCurrentTab(tab);
    window.location.hash = tab;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (tab: string, extraId?: string) => {
    if (activeExam && tab !== 'active-exam') {
      setPendingNavConfirmation({ tab, extraId });
      return;
    }
    executeNavigate(tab, extraId);
  };

  const handleCreateExamFromMaterial = (materialId: string, topics?: string[]) => {
    setSelectedMaterialId(materialId);
    setSelectedMaterialTopics(topics);
    setCurrentTab('create-exam');
  };

  const handleExamSubmitted = (attempt: ExamAttempt) => {
    setActiveExam(null);
    setActiveAttempt(attempt);
    setCurrentTab('results');
  };

  const handleRetakeExam = async (attempt: ExamAttempt) => {
    const exam = await retakeExam(attempt);
    if (exam) {
      setCurrentTab('active-exam');
    }
  };

  const handlePracticeWeak = async (attempt: ExamAttempt) => {
    const exam = await generateWeakTopicExam(attempt);
    if (exam) {
      setCurrentTab('active-exam');
    }
  };

  return (
    <WorkspaceShell
      currentTab={currentTab}
      onNavigate={handleNavigate}
      onOpenUpload={() => {
        if (!activeExam) setIsUploadOpen(true);
      }}
    >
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
          {currentTab === 'dashboard' && (
            <DashboardView
              onNavigate={handleNavigate}
              onOpenUpload={() => setIsUploadOpen(true)}
            />
          )}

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

          {currentTab === 'material-detail' && selectedMaterialId && (
            <MaterialDetailView
              materialId={selectedMaterialId}
              onBack={() => setCurrentTab('materials')}
              onCreateExam={(matId, topics) => {
                handleCreateExamFromMaterial(matId, topics);
              }}
            />
          )}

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

          {currentTab === 'active-exam' && activeExam && (
            <ExamInterfaceView
              exam={activeExam}
              onExamSubmitted={handleExamSubmitted}
              onExit={() =>
                setPendingNavConfirmation({ tab: 'dashboard', isExitExam: true })
              }
            />
          )}

          {currentTab === 'results' && activeAttempt && (
            <ExamResultsView
              attempt={activeAttempt}
              onReviewAnswers={() => setCurrentTab('review')}
              onRetake={() => handleRetakeExam(activeAttempt)}
              onPracticeWeakTopics={() => handlePracticeWeak(activeAttempt)}
              onDashboard={() => setCurrentTab('dashboard')}
            />
          )}

          {currentTab === 'review' && activeAttempt && (
            <QuestionReviewView
              attempt={activeAttempt}
              onBack={() => setCurrentTab('results')}
            />
          )}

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

          {currentTab === 'profile' && (
            <LearningProfileView onCreateExam={() => setCurrentTab('create-exam')} />
          )}

          {currentTab === 'account-profile' && <AccountProfileView />}
        </>
      )}

      <ConfirmDialog
        open={Boolean(pendingNavConfirmation)}
        title={pendingNavConfirmation?.isExitExam ? 'Exit Active Examination?' : 'Leave Active Examination?'}
        description="Leaving now will discard your active examination session. Are you sure you want to continue?"
        confirmLabel="Leave Examination"
        destructive
        onCancel={() => setPendingNavConfirmation(null)}
        onConfirm={() => {
          const target = pendingNavConfirmation;
          setPendingNavConfirmation(null);
          setActiveExam(null);
          if (target) {
            executeNavigate(target.tab, target.extraId);
          }
        }}
      />
    </WorkspaceShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}

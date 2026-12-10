import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signOut,
  reload,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocs,
  collection,
  query,
  limit,
  setDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { authorizedFetch } from '../lib/apiClient';
import {
  User,
  UserProfile,
  LearnerCategory,
  StudyMaterial,
  Exam,
  ExamAttempt,
  LearningProfile,
  DifficultyLevel,
} from '../types';
import { SAMPLE_MATERIALS, INITIAL_SAMPLE_ATTEMPTS } from '../data/sampleMaterials';

export interface ProfileInput {
  firstName: string;
  lastName: string;
  username: string;
  phoneNumber?: string;
  profileImageUrl?: string;
  learnerCategory: LearnerCategory;
  institution?: string;
}

interface AppContextType {
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  profileLoading: boolean;
  serverSessionVerified: boolean;
  user: User | null;
  materials: StudyMaterial[];
  exams: Exam[];
  attempts: ExamAttempt[];
  activeExam: Exam | null;
  activeAttempt: ExamAttempt | null;
  learningProfile: LearningProfile;
  redirectTarget: string | null;
  setRedirectTarget: (tab: string | null) => void;
  refreshAuthAndSession: () => Promise<void>;
  logout: () => Promise<void>;
  checkUsernameAvailability: (username: string) => Promise<boolean>;
  createUserProfile: (input: ProfileInput) => Promise<UserProfile>;
  updateUserProfile: (input: ProfileInput) => Promise<UserProfile>;
  addMaterial: (material: StudyMaterial) => Promise<void>;
  deleteMaterial: (id: string) => Promise<void>;
  getMaterialById: (id: string) => StudyMaterial | undefined;
  saveExam: (exam: Exam) => Promise<void>;
  startExam: (exam: Exam) => void;
  saveAttempt: (attempt: ExamAttempt) => Promise<void>;
  setActiveAttempt: (attempt: ExamAttempt | null) => void;
  setActiveExam: (exam: Exam | null) => void;
  generateWeakTopicExam: (attempt: ExamAttempt) => Promise<Exam | null>;
  retakeExam: (attempt: ExamAttempt) => Promise<Exam | null>;
  loadSampleStudyKit: () => Promise<void>;
  isAiGenerating: boolean;
  setIsAiGenerating: (loading: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function formatFirestoreDate(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as any).toDate === 'function') {
    return (val as any).toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function stripUndefined<T extends Record<string, any>>(obj: T): Partial<T> {
  const clean: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      clean[key] = value;
    }
  }
  return clean as Partial<T>;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [serverSessionVerified, setServerSessionVerified] = useState(false);
  const [redirectTarget, setRedirectTarget] = useState<string | null>(null);

  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<ExamAttempt | null>(null);
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  const verifySessionWithServer = useCallback(async (fbUser: FirebaseUser) => {
    try {
      const token = await fbUser.getIdToken();
      const res = await fetch('/api/auth/session', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setServerSessionVerified(Boolean(data.authenticated && data.uid === fbUser.uid));
      } else {
        setServerSessionVerified(false);
      }
    } catch {
      setServerSessionVerified(false);
    }
  }, []);

  const loadUserWorkspaceData = useCallback(async (fbUser: FirebaseUser) => {
    const uid = fbUser.uid;
    setProfileLoading(true);
    try {
      const profileRef = doc(db, 'users', uid);
      let profileSnap;
      try {
        profileSnap = await getDoc(profileRef);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }

      if (profileSnap && profileSnap.exists()) {
        const raw = profileSnap.data();
        const loadedProfile: UserProfile = {
          uid: raw.uid,
          firstName: raw.firstName || '',
          lastName: raw.lastName || '',
          username: raw.username || '',
          usernameLower: raw.usernameLower || '',
          email: raw.email || fbUser.email || '',
          phoneNumber: raw.phoneNumber || '',
          profileImageUrl: raw.profileImageUrl || '',
          learnerCategory: raw.learnerCategory || 'independent_learner',
          institution: raw.institution || '',
          createdAt: formatFirestoreDate(raw.createdAt),
          updatedAt: formatFirestoreDate(raw.updatedAt),
        };
        setUserProfile(loadedProfile);

        // Fetch user-scoped materials, exams, and attempts (bounded with limit)
        if (fbUser.emailVerified) {
          try {
            const [matSnap, examSnap, attSnap] = await Promise.all([
              getDocs(query(collection(db, 'users', uid, 'materials'), limit(50))),
              getDocs(query(collection(db, 'users', uid, 'exams'), limit(50))),
              getDocs(query(collection(db, 'users', uid, 'attempts'), limit(50))),
            ]);

            const loadedMaterials = matSnap.docs.map((d) => d.data() as StudyMaterial);
            loadedMaterials.sort(
              (a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
            );
            setMaterials(loadedMaterials);

            const loadedExams = examSnap.docs.map((d) => d.data() as Exam);
            loadedExams.sort(
              (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
            setExams(loadedExams);

            const loadedAttempts = attSnap.docs.map((d) => d.data() as ExamAttempt);
            loadedAttempts.sort(
              (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
            );
            setAttempts(loadedAttempts);
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, `users/${uid}/materials`);
          }
        }
      } else {
        setUserProfile(null);
        setMaterials([]);
        setExams([]);
        setAttempts([]);
      }
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser) {
        setUserProfile(null);
        setServerSessionVerified(false);
        setMaterials([]);
        setExams([]);
        setAttempts([]);
        setActiveExam(null);
        setActiveAttempt(null);
        setAuthReady(true);
        return;
      }

      await verifySessionWithServer(fbUser);
      await loadUserWorkspaceData(fbUser);
      setAuthReady(true);
    });

    return unsubscribe;
  }, [verifySessionWithServer, loadUserWorkspaceData]);

  const refreshAuthAndSession = async () => {
    if (!auth.currentUser) return;
    await reload(auth.currentUser);
    await auth.currentUser.getIdToken(true);
    const refreshedUser = auth.currentUser;
    setFirebaseUser(refreshedUser);
    await verifySessionWithServer(refreshedUser);
    await loadUserWorkspaceData(refreshedUser);
  };

  const logout = async () => {
    await signOut(auth);
    setUserProfile(null);
    setMaterials([]);
    setExams([]);
    setAttempts([]);
    setActiveExam(null);
    setActiveAttempt(null);
    setServerSessionVerified(false);
    setRedirectTarget(null);
  };

  const checkUsernameAvailability = async (username: string): Promise<boolean> => {
    const normalized = username.trim().toLowerCase();
    if (!/^[a-z0-9_.-]{3,30}$/.test(normalized)) {
      return false;
    }
    if (userProfile && userProfile.usernameLower === normalized) {
      return true;
    }
    const path = `usernames/${normalized}`;
    try {
      const snap = await getDoc(doc(db, 'usernames', normalized));
      if (!snap.exists()) return true;
      return snap.data()?.uid === firebaseUser?.uid;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, path);
    }
  };

  const createUserProfile = async (input: ProfileInput): Promise<UserProfile> => {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.email) {
      throw new Error('You must be signed in with a verified email to create a profile.');
    }

    const firstName = input.firstName.trim();
    const lastName = input.lastName.trim();
    const username = input.username.trim();
    const usernameLower = username.toLowerCase();
    const phoneNumber = (input.phoneNumber || '').trim();
    const profileImageUrl = (input.profileImageUrl || '').trim();
    const institution = (input.institution || '').trim();

    const available = await checkUsernameAvailability(username);
    if (!available) {
      throw new Error('That username is already taken. Please choose another.');
    }

    const batch = writeBatch(db);
    const userRef = doc(db, 'users', fbUser.uid);
    const usernameRef = doc(db, 'usernames', usernameLower);

    const payload = {
      uid: fbUser.uid,
      firstName,
      lastName,
      username,
      usernameLower,
      email: fbUser.email,
      phoneNumber,
      profileImageUrl,
      learnerCategory: input.learnerCategory,
      institution,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    batch.set(userRef, payload);
    batch.set(usernameRef, {
      uid: fbUser.uid,
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${fbUser.uid}`);
    }

    const nowIso = new Date().toISOString();
    const created: UserProfile = {
      uid: fbUser.uid,
      firstName,
      lastName,
      username,
      usernameLower,
      email: fbUser.email,
      phoneNumber,
      profileImageUrl,
      learnerCategory: input.learnerCategory,
      institution,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setUserProfile(created);
    return created;
  };

  const updateUserProfile = async (input: ProfileInput): Promise<UserProfile> => {
    const fbUser = auth.currentUser;
    if (!fbUser || !userProfile) {
      throw new Error('Active profile session is required to update profile details.');
    }

    const firstName = input.firstName.trim();
    const lastName = input.lastName.trim();
    const username = input.username.trim();
    const usernameLower = username.toLowerCase();
    const phoneNumber = (input.phoneNumber || '').trim();
    const profileImageUrl = (input.profileImageUrl || '').trim();
    const institution = (input.institution || '').trim();

    const usernameChanged = usernameLower !== userProfile.usernameLower;
    if (usernameChanged) {
      const available = await checkUsernameAvailability(username);
      if (!available) {
        throw new Error('That username is already taken. Please choose another.');
      }
    }

    const batch = writeBatch(db);
    const userRef = doc(db, 'users', fbUser.uid);

    batch.update(userRef, {
      firstName,
      lastName,
      username,
      usernameLower,
      phoneNumber,
      profileImageUrl,
      learnerCategory: input.learnerCategory,
      institution,
      updatedAt: serverTimestamp(),
    });

    if (usernameChanged) {
      if (userProfile.usernameLower) {
        batch.delete(doc(db, 'usernames', userProfile.usernameLower));
      }
      batch.set(doc(db, 'usernames', usernameLower), {
        uid: fbUser.uid,
        createdAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${fbUser.uid}`);
    }

    const updated: UserProfile = {
      ...userProfile,
      firstName,
      lastName,
      username,
      usernameLower,
      phoneNumber,
      profileImageUrl,
      learnerCategory: input.learnerCategory,
      institution,
      updatedAt: new Date().toISOString(),
    };
    setUserProfile(updated);
    return updated;
  };

  const addMaterial = async (material: StudyMaterial) => {
    const uid = firebaseUser?.uid;
    const scopedMaterial: StudyMaterial = {
      ...material,
      userId: uid || material.userId,
    };

    setMaterials((prev) => [scopedMaterial, ...prev.filter((m) => m.id !== scopedMaterial.id)]);

    if (uid && firebaseUser?.emailVerified) {
      const { fileBase64Preview: _omit, ...persistedFields } = scopedMaterial;
      const docPayload = stripUndefined({
        ...persistedFields,
        userId: uid,
        createdAt: serverTimestamp(),
      });
      try {
        await setDoc(doc(db, 'users', uid, 'materials', scopedMaterial.id), docPayload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/materials/${scopedMaterial.id}`);
      }
    }
  };

  const deleteMaterial = async (id: string) => {
    setMaterials((prev) => prev.filter((m) => m.id !== id));
    const uid = firebaseUser?.uid;
    if (uid && firebaseUser?.emailVerified) {
      try {
        await deleteDoc(doc(db, 'users', uid, 'materials', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}/materials/${id}`);
      }
    }
  };

  const getMaterialById = (id: string) => {
    return materials.find((m) => m.id === id);
  };

  const saveExam = async (exam: Exam) => {
    const uid = firebaseUser?.uid;
    const scopedExam: Exam = {
      ...exam,
      userId: uid || exam.userId,
    };
    setExams((prev) => [scopedExam, ...prev.filter((e) => e.id !== scopedExam.id)]);

    if (uid && firebaseUser?.emailVerified) {
      const payload = stripUndefined({
        ...scopedExam,
        userId: uid,
        serverCreatedAt: serverTimestamp(),
      });
      try {
        await setDoc(doc(db, 'users', uid, 'exams', scopedExam.id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/exams/${scopedExam.id}`);
      }
    }
  };

  const startExam = (exam: Exam) => {
    void saveExam(exam);
    setActiveExam(exam);
    setActiveAttempt(null);
  };

  const saveAttempt = async (attempt: ExamAttempt) => {
    const uid = firebaseUser?.uid;
    const scopedAttempt: ExamAttempt = {
      ...attempt,
      userId: uid || attempt.userId,
    };
    setAttempts((prev) => [scopedAttempt, ...prev.filter((a) => a.id !== scopedAttempt.id)]);
    setActiveAttempt(scopedAttempt);
    setActiveExam(null);

    if (uid && firebaseUser?.emailVerified) {
      const payload = stripUndefined({
        ...scopedAttempt,
        userId: uid,
        serverCreatedAt: serverTimestamp(),
      });
      try {
        await setDoc(doc(db, 'users', uid, 'attempts', scopedAttempt.id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/attempts/${scopedAttempt.id}`);
      }
    }
  };

  const loadSampleStudyKit = async () => {
    const uid = firebaseUser?.uid;
    if (!uid || !firebaseUser?.emailVerified) return;

    const batch = writeBatch(db);
    const clonedMaterials = SAMPLE_MATERIALS.map((mat) => ({
      ...mat,
      userId: uid,
    }));
    const clonedAttempts = INITIAL_SAMPLE_ATTEMPTS.map((att) => ({
      ...att,
      userId: uid,
    }));

    for (const mat of clonedMaterials) {
      const { fileBase64Preview: _omit, ...rest } = mat;
      batch.set(
        doc(db, 'users', uid, 'materials', mat.id),
        stripUndefined({ ...rest, createdAt: serverTimestamp() })
      );
    }
    for (const att of clonedAttempts) {
      batch.set(
        doc(db, 'users', uid, 'attempts', att.id),
        stripUndefined({ ...att, serverCreatedAt: serverTimestamp() })
      );
    }

    try {
      await batch.commit();
      setMaterials((prev) => {
        const existingIds = new Set(prev.map((m) => m.id));
        return [...clonedMaterials.filter((m) => !existingIds.has(m.id)), ...prev];
      });
      setAttempts((prev) => {
        const existingIds = new Set(prev.map((a) => a.id));
        return [...clonedAttempts.filter((a) => !existingIds.has(a.id)), ...prev];
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}/materials`);
    }
  };

  const derivedUser: User | null = userProfile
    ? {
        id: userProfile.uid,
        name: `${userProfile.firstName} ${userProfile.lastName}`.trim() || userProfile.username,
        email: userProfile.email,
        avatar: userProfile.profileImageUrl || undefined,
        createdAt: userProfile.createdAt,
      }
    : firebaseUser
    ? {
        id: firebaseUser.uid,
        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Scholar',
        email: firebaseUser.email || '',
        avatar: firebaseUser.photoURL || undefined,
        createdAt: new Date().toISOString(),
      }
    : null;

  const computeLearningProfile = (): LearningProfile => {
    const totalExams = attempts.length;
    if (totalExams === 0) {
      return {
        userId: derivedUser?.id || 'guest',
        totalExamsTaken: 0,
        averageScore: 0,
        bestScore: 0,
        materialsUploaded: materials.length,
        strongestTopic: 'None yet',
        weakestTopic: 'None yet',
        difficultyPerformance: { easy: 0, medium: 0, hard: 0, expert: 0 },
        topicMastery: [],
        aiOverallRecommendation:
          'Upload study materials and take your first examination to establish your baseline learning profile.',
      };
    }

    const totalScoreSum = attempts.reduce((acc, a) => acc + a.scorePercentage, 0);
    const avgScore = Math.round(totalScoreSum / totalExams);
    const bestScore = Math.max(...attempts.map((a) => a.scorePercentage));

    const topicStats: Record<string, { attempts: number; totalPercent: number }> = {};
    const diffStats: Record<DifficultyLevel, { total: number; sum: number }> = {
      easy: { total: 0, sum: 0 },
      medium: { total: 0, sum: 0 },
      hard: { total: 0, sum: 0 },
      expert: { total: 0, sum: 0 },
    };

    attempts.forEach((att) => {
      if (diffStats[att.difficulty]) {
        diffStats[att.difficulty].total += 1;
        diffStats[att.difficulty].sum += att.scorePercentage;
      }
      att.topicBreakdown?.forEach((tb) => {
        if (!topicStats[tb.topic]) {
          topicStats[tb.topic] = { attempts: 0, totalPercent: 0 };
        }
        topicStats[tb.topic].attempts += 1;
        topicStats[tb.topic].totalPercent += tb.percentage;
      });
    });

    const topicMastery = Object.entries(topicStats).map(([topic, stat]) => {
      const avg = Math.round(stat.totalPercent / stat.attempts);
      let status: 'mastered' | 'proficient' | 'developing' | 'needs_work' = 'needs_work';
      if (avg >= 85) status = 'mastered';
      else if (avg >= 70) status = 'proficient';
      else if (avg >= 50) status = 'developing';
      return { topic, attempts: stat.attempts, avgScore: avg, status };
    });

    topicMastery.sort((a, b) => b.avgScore - a.avgScore);

    const strongest = topicMastery[0]?.topic || 'None yet';
    const weakest = topicMastery[topicMastery.length - 1]?.topic || 'None yet';

    const diffPerformance = {
      easy: diffStats.easy.total > 0 ? Math.round(diffStats.easy.sum / diffStats.easy.total) : 0,
      medium: diffStats.medium.total > 0 ? Math.round(diffStats.medium.sum / diffStats.medium.total) : 0,
      hard: diffStats.hard.total > 0 ? Math.round(diffStats.hard.sum / diffStats.hard.total) : 0,
      expert: diffStats.expert.total > 0 ? Math.round(diffStats.expert.sum / diffStats.expert.total) : 0,
    };

    let aiOverallRecommendation = `You show steady mastery in ${strongest}. Focus your next practice session on ${weakest} to balance your retention.`;
    if (avgScore >= 85) {
      aiOverallRecommendation =
        'Strong consistency across your exams. Consider stepping up to Hard or Expert synthesis questions.';
    }

    return {
      userId: derivedUser?.id || 'guest',
      totalExamsTaken: totalExams,
      averageScore: avgScore,
      bestScore,
      materialsUploaded: materials.length,
      strongestTopic: strongest,
      weakestTopic: weakest,
      difficultyPerformance: diffPerformance,
      topicMastery,
      aiOverallRecommendation,
    };
  };

  const generateWeakTopicExam = async (attempt: ExamAttempt): Promise<Exam | null> => {
    setIsAiGenerating(true);
    try {
      const weakTopics =
        attempt.weakTopics.length > 0
          ? attempt.weakTopics
          : attempt.topicBreakdown.map((t) => t.topic);
      const relevantMaterial =
        materials.find((m) => attempt.materialTitles.includes(m.title)) || materials[0];

      const res = await authorizedFetch('/api/exams/generate', {
        method: 'POST',
        body: JSON.stringify({
          materialSummary: relevantMaterial?.summary || attempt.materialTitles.join(', '),
          selectedTopics: weakTopics,
          questionCount: Math.min(6, Math.max(4, weakTopics.length * 2)),
          difficulty: attempt.difficulty,
          questionTypes: ['multiple_choice', 'true_false', 'short_answer'],
          contentChunks: relevantMaterial?.contentChunks || [],
          facts: relevantMaterial?.facts || [],
          definitions: relevantMaterial?.definitions || [],
          rawExtractedText: relevantMaterial?.rawExtractedText || relevantMaterial?.summary || '',
          weakTopicContext: `Previous mistakes: ${attempt.reviews
            .filter((r) => !r.isCorrect)
            .map((r) => `[Topic: ${r.topic}] Misconception: ${r.misconception || r.question}`)
            .join('; ')}`,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success || !data.questions) {
        throw new Error(data.error || 'Failed to generate adaptive exam');
      }

      const newExam: Exam = {
        id: `exam_adaptive_${Date.now()}`,
        userId: firebaseUser?.uid || 'guest',
        title: `Targeted Practice: ${weakTopics[0] || 'Weak Topics Reinforcement'}`,
        materialIds: relevantMaterial ? [relevantMaterial.id] : [],
        materialTitles: relevantMaterial ? [relevantMaterial.title] : attempt.materialTitles,
        selectedTopics: weakTopics,
        questionCount: data.questions.length,
        difficulty: attempt.difficulty,
        questionTypes: ['multiple_choice', 'true_false', 'short_answer'],
        timeLimitMinutes: 10,
        createdAt: new Date().toISOString(),
        questions: data.questions,
        isWeakTopicPractice: true,
      };

      startExam(newExam);
      return newExam;
    } catch (err) {
      console.error('Error generating weak topic exam:', err);
      return null;
    } finally {
      setIsAiGenerating(false);
    }
  };

  const retakeExam = async (attempt: ExamAttempt): Promise<Exam | null> => {
    const existingExam = exams.find((e) => e.id === attempt.examId);
    if (existingExam) {
      startExam(existingExam);
      return existingExam;
    }

    const reconstructedExam: Exam = {
      id: `exam_retake_${Date.now()}`,
      userId: firebaseUser?.uid || 'guest',
      title: `${attempt.examTitle} (Retake)`,
      materialIds: [],
      materialTitles: attempt.materialTitles,
      selectedTopics: attempt.topicBreakdown.map((t) => t.topic),
      questionCount: attempt.totalQuestions,
      difficulty: attempt.difficulty,
      questionTypes: ['multiple_choice', 'true_false', 'short_answer'],
      timeLimitMinutes: Math.max(5, Math.ceil(attempt.timeTakenSeconds / 60)),
      createdAt: new Date().toISOString(),
      questions: attempt.reviews.map((r, idx) => ({
        id: r.questionId || `q_retake_${idx}`,
        question: r.question,
        type: r.type,
        difficulty: attempt.difficulty,
        topic: r.topic,
        subtopic: r.subtopic,
        options: r.options || (r.type === 'true_false' ? ['True', 'False'] : undefined),
        correctAnswer: r.correctAnswer,
        explanation: r.explanation,
        conceptTested: r.conceptTested,
      })),
      isWeakTopicPractice: attempt.isWeakTopicPractice,
    };

    startExam(reconstructedExam);
    return reconstructedExam;
  };

  return (
    <AppContext.Provider
      value={{
        authReady,
        firebaseUser,
        userProfile,
        profileLoading,
        serverSessionVerified,
        user: derivedUser,
        materials,
        exams,
        attempts,
        activeExam,
        activeAttempt,
        learningProfile: computeLearningProfile(),
        redirectTarget,
        setRedirectTarget,
        refreshAuthAndSession,
        logout,
        checkUsernameAvailability,
        createUserProfile,
        updateUserProfile,
        addMaterial,
        deleteMaterial,
        getMaterialById,
        saveExam,
        startExam,
        saveAttempt,
        setActiveAttempt,
        setActiveExam,
        generateWeakTopicExam,
        retakeExam,
        loadSampleStudyKit,
        isAiGenerating,
        setIsAiGenerating,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

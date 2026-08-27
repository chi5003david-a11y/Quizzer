import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  StudyMaterial,
  Exam,
  ExamAttempt,
  LearningProfile,
  DifficultyLevel,
  QuestionType,
} from '../types';
import { SAMPLE_MATERIALS, INITIAL_SAMPLE_ATTEMPTS } from '../data/sampleMaterials';

interface AppContextType {
  user: User | null;
  materials: StudyMaterial[];
  exams: Exam[];
  attempts: ExamAttempt[];
  activeExam: Exam | null;
  activeAttempt: ExamAttempt | null;
  learningProfile: LearningProfile;
  login: (email: string, name?: string) => void;
  logout: () => void;
  addMaterial: (material: StudyMaterial) => void;
  deleteMaterial: (id: string) => void;
  getMaterialById: (id: string) => StudyMaterial | undefined;
  saveExam: (exam: Exam) => void;
  startExam: (exam: Exam) => void;
  saveAttempt: (attempt: ExamAttempt) => void;
  setActiveAttempt: (attempt: ExamAttempt | null) => void;
  setActiveExam: (exam: Exam | null) => void;
  generateWeakTopicExam: (attempt: ExamAttempt) => Promise<Exam | null>;
  retakeExam: (attempt: ExamAttempt) => Promise<Exam | null>;
  isAiGenerating: boolean;
  setIsAiGenerating: (loading: boolean) => void;
}

const STORAGE_KEYS = {
  USER: 'examora_user_v1',
  MATERIALS: 'examora_materials_v1',
  EXAMS: 'examora_exams_v1',
  ATTEMPTS: 'examora_attempts_v1',
};

const DEFAULT_USER: User = {
  id: 'usr_joshua_1',
  name: 'Joshua Vance',
  email: 'joshua.vance@student.edu',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  createdAt: '2026-08-01T08:00:00Z',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return DEFAULT_USER;
  });

  const [materials, setMaterials] = useState<StudyMaterial[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MATERIALS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error(e);
      }
    }
    return SAMPLE_MATERIALS;
  });

  const [exams, setExams] = useState<Exam[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.EXAMS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  const [attempts, setAttempts] = useState<ExamAttempt[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ATTEMPTS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_SAMPLE_ATTEMPTS;
  });

  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<ExamAttempt | null>(() => INITIAL_SAMPLE_ATTEMPTS[0] || null);
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // Sync to LocalStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(materials));
  }, [materials]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(exams));
  }, [exams]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(attempts));
  }, [attempts]);

  const login = (email: string, name?: string) => {
    const newUser: User = {
      id: `usr_${Date.now()}`,
      name: name || email.split('@')[0] || 'Student',
      email,
      createdAt: new Date().toISOString(),
    };
    setUser(newUser);
  };

  const logout = () => {
    setUser(null);
  };

  const addMaterial = (material: StudyMaterial) => {
    setMaterials((prev) => [material, ...prev.filter((m) => m.id !== material.id)]);
  };

  const deleteMaterial = (id: string) => {
    setMaterials((prev) => prev.filter((m) => m.id !== id));
  };

  const getMaterialById = (id: string) => {
    return materials.find((m) => m.id === id);
  };

  const saveExam = (exam: Exam) => {
    setExams((prev) => [exam, ...prev.filter((e) => e.id !== exam.id)]);
  };

  const startExam = (exam: Exam) => {
    saveExam(exam);
    setActiveExam(exam);
    setActiveAttempt(null);
  };

  const saveAttempt = (attempt: ExamAttempt) => {
    setAttempts((prev) => [attempt, ...prev.filter((a) => a.id !== attempt.id)]);
    setActiveAttempt(attempt);
    setActiveExam(null);
  };

  // Compute live Learning Profile
  const computeLearningProfile = (): LearningProfile => {
    const totalExams = attempts.length;
    if (totalExams === 0) {
      return {
        userId: user?.id || 'guest',
        totalExamsTaken: 0,
        averageScore: 0,
        bestScore: 0,
        materialsUploaded: materials.length,
        strongestTopic: 'None yet',
        weakestTopic: 'None yet',
        difficultyPerformance: { easy: 0, medium: 0, hard: 0, expert: 0 },
        topicMastery: [],
        aiOverallRecommendation: 'Upload study materials and take your first examination to establish your baseline learning profile.',
      };
    }

    const totalScoreSum = attempts.reduce((acc, a) => acc + a.scorePercentage, 0);
    const avgScore = Math.round(totalScoreSum / totalExams);
    const bestScore = Math.max(...attempts.map((a) => a.scorePercentage));

    // Aggregate topic stats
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

    const strongest = topicMastery[0]?.topic || 'Chemical Bonding';
    const weakest = topicMastery[topicMastery.length - 1]?.topic || 'Acids and Bases';

    const diffPerformance = {
      easy: diffStats.easy.total > 0 ? Math.round(diffStats.easy.sum / diffStats.easy.total) : 85,
      medium: diffStats.medium.total > 0 ? Math.round(diffStats.medium.sum / diffStats.medium.total) : (avgScore || 75),
      hard: diffStats.hard.total > 0 ? Math.round(diffStats.hard.sum / diffStats.hard.total) : 60,
      expert: diffStats.expert.total > 0 ? Math.round(diffStats.expert.sum / diffStats.expert.total) : 45,
    };

    let aiOverallRecommendation = `You have strong comprehension in ${strongest}. Focus your next practice session on ${weakest} to balance your subject mastery.`;
    if (avgScore >= 85) {
      aiOverallRecommendation = `Outstanding consistency across your exams! You are ready to tackle Hard and Expert tier synthesis challenges.`;
    }

    return {
      userId: user?.id || 'guest',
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
      const weakTopics = attempt.weakTopics.length > 0 ? attempt.weakTopics : attempt.topicBreakdown.map((t) => t.topic);
      const relevantMaterial = materials.find((m) => attempt.materialTitles.includes(m.title)) || materials[0];

      const res = await fetch('/api/exams/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          materialSummary: relevantMaterial?.summary || attempt.materialTitles.join(', '),
          selectedTopics: weakTopics,
          questionCount: Math.min(6, Math.max(4, weakTopics.length * 2)),
          difficulty: attempt.difficulty,
          questionTypes: ['multiple_choice', 'true_false', 'short_answer'],
          weakTopicContext: `Previous mistakes: ${attempt.reviews.filter((r) => !r.isCorrect).map((r) => `[Topic: ${r.topic}] Misconception: ${r.misconception || r.question}`).join('; ')}`,
        }),
      });

      const data = await res.json();
      if (!data.success || !data.questions) {
        throw new Error(data.error || 'Failed to generate adaptive exam');
      }

      const newExam: Exam = {
        id: `exam_adaptive_${Date.now()}`,
        userId: user?.id || 'usr_joshua_1',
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
    // Look up original exam or reconstruct questions
    const existingExam = exams.find((e) => e.id === attempt.examId);
    if (existingExam) {
      startExam(existingExam);
      return existingExam;
    }

    // Reconstruct exam from attempt reviews
    const reconstructedExam: Exam = {
      id: `exam_retake_${Date.now()}`,
      userId: user?.id || 'usr_joshua_1',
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
        user,
        materials,
        exams,
        attempts,
        activeExam,
        activeAttempt,
        learningProfile: computeLearningProfile(),
        login,
        logout,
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

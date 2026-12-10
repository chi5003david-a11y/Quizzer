export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

export type QuestionType = 'multiple_choice' | 'true_false' | 'short_answer';

export type LearnerCategory =
  | 'secondary_school_student'
  | 'university_student'
  | 'independent_learner';

export const LEARNER_CATEGORY_LABELS: Record<LearnerCategory, string> = {
  secondary_school_student: 'Secondary school student',
  university_student: 'University student',
  independent_learner: 'Independent learner',
};

export interface UserProfile {
  uid: string;
  firstName: string;
  lastName: string;
  username: string;
  usernameLower: string;
  email: string;
  phoneNumber?: string;
  profileImageUrl?: string;
  learnerCategory: LearnerCategory;
  institution?: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export interface MaterialDefinition {
  term: string;
  definition: string;
  topic?: string;
}

export interface MaterialFact {
  fact: string;
  topic: string;
  sourceReference?: string;
}

export interface MaterialExample {
  scenario: string;
  explanation: string;
  topic: string;
}

export interface MaterialProcess {
  processName: string;
  steps: string[];
  topic: string;
}

export interface ContentChunk {
  chunkId: string;
  topic: string;
  subtopic?: string;
  sourceReference?: string;
  content: string;
  keyTerms?: string[];
}

export interface MaterialTopic {
  id: string;
  name: string;
  description: string;
  subtopics: string[];
  keyConcepts: string[];
  definitions?: MaterialDefinition[];
  formulasOrRules?: string[];
  processes?: string[];
}

export interface StudyMaterial {
  id: string;
  userId: string;
  title: string;
  fileName: string;
  fileType: 'pdf' | 'image' | 'text' | 'scanned_note';
  fileSize: number;
  uploadDate: string;
  summary: string;
  qualityStatus: {
    isReadable: boolean;
    confidenceScore: number;
    notes?: string;
  };
  stats: {
    topicCount: number;
    subtopicCount: number;
    conceptCount: number;
    estimatedStudyMinutes: number;
    chunkCount?: number;
  };
  topics: MaterialTopic[];
  learningObjectives: string[];
  rawExtractedText?: string;
  contentChunks?: ContentChunk[];
  facts?: MaterialFact[];
  examples?: MaterialExample[];
  processes?: MaterialProcess[];
  definitions?: MaterialDefinition[];
  fileBase64Preview?: string;
}

export interface SourceGrounding {
  chunkId?: string;
  sourceReference?: string;
  supportingText: string;
  exactFactOrQuote?: string;
}

export interface QuestionValidation {
  grounded: boolean;
  confidence: number;
  issues?: string[];
}

export interface Question {
  id: string;
  question: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  topic: string;
  subtopic?: string;
  options?: string[];
  correctAnswer: number | string;
  explanation: string;
  conceptTested: string;
  rubricGuidance?: string;
  sourceGrounding?: SourceGrounding;
  validation?: QuestionValidation;
}

export interface Exam {
  id: string;
  userId: string;
  title: string;
  materialIds: string[];
  materialTitles: string[];
  selectedTopics: string[];
  questionCount: number;
  difficulty: DifficultyLevel;
  questionTypes: QuestionType[];
  timeLimitMinutes: number;
  createdAt: string;
  questions: Question[];
  isWeakTopicPractice?: boolean;
  sourceGroundingStatus?: {
    isFullyGrounded: boolean;
    groundedRatio: number;
  };
}

export interface QuestionReview {
  questionId: string;
  question: string;
  type: QuestionType;
  topic: string;
  subtopic?: string;
  studentAnswer: string | number;
  correctAnswer: string | number;
  isCorrect: boolean;
  score: number;
  explanation: string;
  misconception?: string;
  correctConcept?: string;
  conceptTested: string;
  options?: string[];
  sourceGrounding?: SourceGrounding;
}

export interface TopicPerformance {
  topic: string;
  total: number;
  correct: number;
  percentage: number;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  userId: string;
  examTitle: string;
  materialTitles: string[];
  difficulty: DifficultyLevel;
  startedAt: string;
  submittedAt: string;
  timeTakenSeconds: number;
  totalQuestions: number;
  correctAnswers: number;
  scorePercentage: number;
  performanceTier: 'outstanding' | 'excellent' | 'good' | 'improving' | 'needs_practice';
  performanceRemarkTitle: string;
  performanceRemarkBody: string;
  topicBreakdown: TopicPerformance[];
  strongTopics: string[];
  weakTopics: string[];
  aiInsight: string;
  recommendedNextStep: string;
  reviews: QuestionReview[];
  isWeakTopicPractice?: boolean;
}

export interface LearningProfile {
  userId: string;
  totalExamsTaken: number;
  averageScore: number;
  bestScore: number;
  materialsUploaded: number;
  strongestTopic: string;
  weakestTopic: string;
  difficultyPerformance: {
    easy: number;
    medium: number;
    hard: number;
    expert: number;
  };
  topicMastery: {
    topic: string;
    attempts: number;
    avgScore: number;
    status: 'mastered' | 'proficient' | 'developing' | 'needs_work';
  }[];
  aiOverallRecommendation: string;
}

import React from 'react';
import { Sparkles, BrainCircuit } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LEARNER_CATEGORY_LABELS } from '../types';
import { Button, Card, UserAvatar } from './ui/DesignPrimitives';

interface LearningProfileViewProps {
  onCreateExam: () => void;
}

export const LearningProfileView: React.FC<LearningProfileViewProps> = ({ onCreateExam }) => {
  const { userProfile, learningProfile } = useApp();

  const getMasteryLabel = (percentage: number) => {
    if (percentage >= 85) return { label: 'Mastered', text: 'text-[#059669]', bar: 'bg-[#059669]' };
    if (percentage >= 70) return { label: 'Proficient', text: 'text-[#7655D9]', bar: 'bg-[#7655D9]' };
    if (percentage >= 50) return { label: 'Developing', text: 'text-[#B45309]', bar: 'bg-[#F4C84A]' };
    return { label: 'Needs Focus', text: 'text-[#DC2626]', bar: 'bg-[#DC2626]' };
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header Card */}
      <Card padding="lg" className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          <UserAvatar
            firstName={userProfile?.firstName}
            lastName={userProfile?.lastName}
            imageUrl={userProfile?.profileImageUrl}
            size="lg"
          />
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-[#17152A] truncate">
              {userProfile ? `${userProfile.firstName} ${userProfile.lastName}` : 'Learner'}
            </h1>
            <div className="text-xs text-[#77758A] mt-0.5">
              {userProfile ? LEARNER_CATEGORY_LABELS[userProfile.learnerCategory] : 'Learner'}
              {userProfile?.institution ? ` · ${userProfile.institution}` : ''}
            </div>
            <div className="text-xs text-[#17152A] font-medium mt-2 tabular-nums">
              Overall Average: <strong className="font-mono text-[#059669]">{learningProfile.averageScore}%</strong>
              <span aria-hidden="true"> · </span>
              Best Score: <strong className="font-mono text-[#7655D9]">{learningProfile.bestScore}%</strong>
            </div>
          </div>
        </div>

        <Button variant="primary" onClick={onCreateExam}>
          <Sparkles className="w-4 h-4" />
          <span>Launch Diagnostic Exam</span>
        </Button>
      </Card>

      {/* Evaluation Summary */}
      <Card padding="md" className="space-y-4">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-4 h-4 text-[#7655D9]" />
          <h2 className="text-base font-bold text-[#17152A]">
            Learning Trajectory &amp; Focus Areas
          </h2>
        </div>

        <p className="text-sm text-[#17152A] leading-relaxed max-w-3xl">
          {learningProfile.aiOverallRecommendation}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
          <div className="p-3.5 rounded-xl bg-[#F7F7FC] border border-[#E5E3F1]">
            <div className="text-[#77758A]">Strongest Topic</div>
            <div className="font-semibold text-[#059669] mt-1">
              {learningProfile.strongestTopic}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F7F7FC] border border-[#E5E3F1]">
            <div className="text-[#77758A]">Priority Review Topic</div>
            <div className="font-semibold text-[#B45309] mt-1">
              {learningProfile.weakestTopic}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F7F7FC] border border-[#E5E3F1]">
            <div className="text-[#77758A]">Completed Assessments</div>
            <div className="font-mono font-semibold text-[#35216B] mt-1 tabular-nums">
              {learningProfile.totalExamsTaken} Exam{learningProfile.totalExamsTaken === 1 ? '' : 's'}
            </div>
          </div>
        </div>
      </Card>

      {/* Topic Mastery Matrix */}
      <Card padding="md" className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#17152A]">Topic Mastery Matrix</h2>
          <p className="text-xs text-[#77758A] mt-0.5">
            Calculated directly from your graded examination attempts
          </p>
        </div>

        {learningProfile.topicMastery.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#77758A] bg-[#F7F7FC] rounded-xl border border-dashed border-[#E5E3F1]">
            Complete an examination to populate your topic mastery analytics.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {learningProfile.topicMastery.map((tm, idx) => {
              const style = getMasteryLabel(tm.avgScore);
              return (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#F7F7FC] border border-[#E5E3F1] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-sm text-[#17152A]">{tm.topic}</span>
                    <span className={`text-xs font-semibold shrink-0 ${style.text}`}>
                      {style.label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#77758A] tabular-nums">
                    <span>
                      {tm.attempts} Assessment{tm.attempts === 1 ? '' : 's'}
                    </span>
                    <span className="font-mono font-bold text-[#17152A]">{tm.avgScore}%</span>
                  </div>

                  <div className="w-full bg-white rounded-full h-2 overflow-hidden border border-[#E5E3F1]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
                      style={{ width: `${tm.avgScore}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Difficulty Performance Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Easy Recall', val: learningProfile.difficultyPerformance.easy, desc: 'Factual understanding' },
          { label: 'Medium Application', val: learningProfile.difficultyPerformance.medium, desc: 'Mechanism application' },
          { label: 'Hard Analysis', val: learningProfile.difficultyPerformance.hard, desc: 'Multi-step reasoning' },
          { label: 'Expert Synthesis', val: learningProfile.difficultyPerformance.expert, desc: 'Complex synthesis' },
        ].map((tier) => (
          <Card key={tier.label} padding="md" className="text-center">
            <div className="text-xs font-semibold text-[#35216B]">{tier.label}</div>
            <div className="text-2xl font-bold font-mono text-[#17152A] tabular-nums mt-1">
              {tier.val}%
            </div>
            <div className="text-xs text-[#77758A] mt-0.5">{tier.desc}</div>
          </Card>
        ))}
      </div>
    </div>
  );
};

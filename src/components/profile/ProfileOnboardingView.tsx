import React, { useState, useEffect } from 'react';
import { CheckCircle2, LogOut, ArrowRight, GraduationCap, BookOpen, Compass } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LearnerCategory, LEARNER_CATEGORY_LABELS } from '../../types';
import { BrandLogo } from '../ui/BrandLogo';
import {
  Button,
  Card,
  FormField,
  StatusBanner,
  inputBaseClass,
  isSafeHttpsUrl,
} from '../ui/DesignPrimitives';

const CATEGORY_OPTIONS: {
  value: LearnerCategory;
  label: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  {
    value: 'secondary_school_student',
    label: LEARNER_CATEGORY_LABELS.secondary_school_student,
    description: 'High school, GCSE, A-Level, or secondary coursework',
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    value: 'university_student',
    label: LEARNER_CATEGORY_LABELS.university_student,
    description: 'Undergraduate, graduate, or professional degree studies',
    icon: <GraduationCap className="w-4 h-4" />,
  },
  {
    value: 'independent_learner',
    label: LEARNER_CATEGORY_LABELS.independent_learner,
    description: 'Self-paced certifications, upskilling, or independent study',
    icon: <Compass className="w-4 h-4" />,
  },
];

export const ProfileOnboardingView: React.FC = () => {
  const { firebaseUser, createUserProfile, checkUsernameAvailability, logout } = useApp();

  const initialNames = (firebaseUser?.displayName || '').trim().split(/\s+/);
  const [firstName, setFirstName] = useState(initialNames[0] || '');
  const [lastName, setLastName] = useState(initialNames.slice(1).join(' ') || '');
  const [username, setUsername] = useState('');
  const [learnerCategory, setLearnerCategory] = useState<LearnerCategory>('university_student');
  const [institution, setInstitution] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Suggest initial username from email once
  useEffect(() => {
    if (!username && firebaseUser?.email) {
      const base = firebaseUser.email
        .split('@')[0]
        .replace(/[^a-zA-Z0-9_.-]/g, '')
        .slice(0, 20);
      if (base.length >= 3) {
        setUsername(base);
      }
    }
  }, [firebaseUser?.email]);

  // Debounced username uniqueness check
  useEffect(() => {
    const trimmed = username.trim();
    if (!trimmed) {
      setUsernameStatus('idle');
      return;
    }
    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(trimmed)) {
      setUsernameStatus('invalid');
      return;
    }
    setUsernameStatus('checking');
    const timer = setTimeout(async () => {
      try {
        const available = await checkUsernameAvailability(trimmed);
        setUsernameStatus(available ? 'available' : 'taken');
      } catch {
        setUsernameStatus('idle');
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [username]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const errs: Record<string, string> = {};

    if (!firstName.trim()) errs.firstName = 'First name is required.';
    if (firstName.trim().length > 60) errs.firstName = 'First name must be 60 characters or fewer.';

    if (!lastName.trim()) errs.lastName = 'Last name is required.';
    if (lastName.trim().length > 60) errs.lastName = 'Last name must be 60 characters or fewer.';

    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username.trim())) {
      errs.username = 'Username must be 3–30 characters using letters, numbers, dots, underscores, or hyphens.';
    } else if (usernameStatus === 'taken') {
      errs.username = 'This username is already taken.';
    }

    if (
      (learnerCategory === 'secondary_school_student' || learnerCategory === 'university_student') &&
      institution.trim().length > 120
    ) {
      errs.institution = 'Institution must be 120 characters or fewer.';
    }

    if (phoneNumber.trim() && !/^\+?[0-9()\-\s]{7,24}$/.test(phoneNumber.trim())) {
      errs.phoneNumber = 'Enter a valid phone number (7–24 digits/characters).';
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSaving(true);
    try {
      const googleAvatar =
        firebaseUser?.photoURL && isSafeHttpsUrl(firebaseUser.photoURL)
          ? firebaseUser.photoURL
          : '';
      await createUserProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: username.trim(),
        learnerCategory,
        institution: institution.trim(),
        phoneNumber: phoneNumber.trim(),
        profileImageUrl: googleAvatar,
      });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7FC] flex flex-col justify-between px-4 py-8 sm:py-12">
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-[560px] space-y-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <BrandLogo size="md" />
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#77758A] hover:text-[#35216B]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>

          <Card padding="lg" className="space-y-6 shadow-sm">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#7655D9]">Step 2 of 2 · Learner Profile</div>
              <h1 className="text-xl font-bold text-[#17152A]">Complete your profile</h1>
              <p className="text-sm text-[#77758A]">
                Personalize your EXAMORA AI account for{' '}
                <span className="font-medium text-[#17152A]">{firebaseUser?.email}</span>.
              </p>
            </div>

            {submitError && <StatusBanner tone="error" message={submitError} />}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="First name"
                  htmlFor="onboard-first-name"
                  required
                  error={fieldErrors.firstName}
                >
                  <input
                    id="onboard-first-name"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Ada"
                    maxLength={60}
                    className={inputBaseClass}
                    required
                  />
                </FormField>

                <FormField
                  label="Last name"
                  htmlFor="onboard-last-name"
                  required
                  error={fieldErrors.lastName}
                >
                  <input
                    id="onboard-last-name"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Lovelace"
                    maxLength={60}
                    className={inputBaseClass}
                    required
                  />
                </FormField>
              </div>

              <FormField
                label="Username"
                htmlFor="onboard-username"
                required
                error={fieldErrors.username}
                rightSlot={
                  usernameStatus === 'checking' ? (
                    <span className="text-xs text-[#77758A]">Checking availability...</span>
                  ) : usernameStatus === 'available' ? (
                    <span className="text-xs text-[#059669] font-medium inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Available
                    </span>
                  ) : usernameStatus === 'taken' ? (
                    <span className="text-xs text-[#DC2626] font-medium">Already taken</span>
                  ) : null
                }
                hint="3–30 characters (letters, numbers, ., _, -)"
              >
                <input
                  id="onboard-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ada.lovelace"
                  maxLength={30}
                  className={inputBaseClass}
                  required
                />
              </FormField>

              <FormField label="Learner category" required>
                <div className="grid grid-cols-1 gap-2.5 pt-0.5">
                  {CATEGORY_OPTIONS.map((opt) => {
                    const active = learnerCategory === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setLearnerCategory(opt.value)}
                        className={`p-3.5 rounded-xl border text-left transition-all flex items-start gap-3 ${
                          active
                            ? 'bg-[#F2EFFB] border-[#7655D9] text-[#17152A]'
                            : 'bg-white border-[#E5E3F1] hover:border-[#CFCBE4] text-[#17152A]'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            active ? 'bg-[#7655D9] text-white' : 'bg-[#F7F7FC] text-[#77758A]'
                          }`}
                        >
                          {opt.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-[#17152A]">{opt.label}</div>
                          <div className="text-xs text-[#77758A] mt-0.5">{opt.description}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label={
                    learnerCategory === 'independent_learner'
                      ? 'Institution or organization (optional)'
                      : 'School or university (optional)'
                  }
                  htmlFor="onboard-institution"
                  error={fieldErrors.institution}
                >
                  <input
                    id="onboard-institution"
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder={
                      learnerCategory === 'secondary_school_student'
                        ? 'Northbridge High School'
                        : learnerCategory === 'university_student'
                        ? 'University of Manchester'
                        : 'Self-directed study'
                    }
                    maxLength={120}
                    className={inputBaseClass}
                  />
                </FormField>

                <FormField
                  label="Phone number (optional)"
                  htmlFor="onboard-phone"
                  error={fieldErrors.phoneNumber}
                >
                  <input
                    id="onboard-phone"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+44 7700 900123"
                    maxLength={24}
                    className={inputBaseClass}
                  />
                </FormField>
              </div>

              <div className="pt-2">
                <Button
                  id="complete-onboarding-btn"
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={isSaving}
                  className="w-full"
                >
                  <span>Save Profile &amp; Enter Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>

      <footer className="text-center text-xs text-[#77758A] pt-6">
        EXAMORA AI · JoLight Technologies
      </footer>
    </div>
  );
};

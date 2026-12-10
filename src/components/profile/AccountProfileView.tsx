import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  KeyRound,
  LogOut,
  ShieldCheck,
  Save,
  Calendar,
} from 'lucide-react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth, mapFirebaseAuthError } from '../../lib/firebase';
import { useApp } from '../../context/AppContext';
import { LearnerCategory, LEARNER_CATEGORY_LABELS } from '../../types';
import {
  Button,
  Card,
  FormField,
  StatusBanner,
  UserAvatar,
  inputBaseClass,
  isSafeHttpsUrl,
} from '../ui/DesignPrimitives';

export const AccountProfileView: React.FC = () => {
  const {
    userProfile,
    firebaseUser,
    serverSessionVerified,
    updateUserProfile,
    checkUsernameAvailability,
    logout,
  } = useApp();

  const [firstName, setFirstName] = useState(userProfile?.firstName || '');
  const [lastName, setLastName] = useState(userProfile?.lastName || '');
  const [username, setUsername] = useState(userProfile?.username || '');
  const [phoneNumber, setPhoneNumber] = useState(userProfile?.phoneNumber || '');
  const [profileImageUrl, setProfileImageUrl] = useState(userProfile?.profileImageUrl || '');
  const [learnerCategory, setLearnerCategory] = useState<LearnerCategory>(
    userProfile?.learnerCategory || 'independent_learner'
  );
  const [institution, setInstitution] = useState(userProfile?.institution || '');

  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saveFeedback, setSaveFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [resetLoading, setResetLoading] = useState(false);
  const [resetFeedback, setResetFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (!userProfile) return;
    setFirstName(userProfile.firstName);
    setLastName(userProfile.lastName);
    setUsername(userProfile.username);
    setPhoneNumber(userProfile.phoneNumber || '');
    setProfileImageUrl(userProfile.profileImageUrl || '');
    setLearnerCategory(userProfile.learnerCategory);
    setInstitution(userProfile.institution || '');
  }, [userProfile]);

  useEffect(() => {
    const trimmed = username.trim();
    if (!trimmed || trimmed.toLowerCase() === userProfile?.usernameLower) {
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
  }, [username, userProfile?.usernameLower]);

  if (!userProfile) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveFeedback(null);
    const errs: Record<string, string> = {};

    if (!firstName.trim()) errs.firstName = 'First name is required.';
    if (firstName.trim().length > 60) errs.firstName = 'Maximum 60 characters.';

    if (!lastName.trim()) errs.lastName = 'Last name is required.';
    if (lastName.trim().length > 60) errs.lastName = 'Maximum 60 characters.';

    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username.trim())) {
      errs.username = 'Username must be 3–30 characters (letters, numbers, ., _, -).';
    } else if (usernameStatus === 'taken') {
      errs.username = 'That username is already in use.';
    }

    if (phoneNumber.trim() && !/^\+?[0-9()\-\s]{7,24}$/.test(phoneNumber.trim())) {
      errs.phoneNumber = 'Enter a valid phone number (7–24 digits/characters).';
    }

    if (profileImageUrl.trim() && !isSafeHttpsUrl(profileImageUrl.trim())) {
      errs.profileImageUrl = 'Profile image URL must begin with https://';
    }

    if (institution.trim().length > 120) {
      errs.institution = 'Institution name must be 120 characters or fewer.';
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSaving(true);
    try {
      await updateUserProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: username.trim(),
        phoneNumber: phoneNumber.trim(),
        profileImageUrl: profileImageUrl.trim(),
        learnerCategory,
        institution: institution.trim(),
      });
      setSaveFeedback({
        tone: 'success',
        message: 'Your profile changes have been saved.',
      });
    } catch (err) {
      setSaveFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to save profile changes.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendPasswordReset = async () => {
    if (!userProfile.email) return;
    setResetLoading(true);
    setResetFeedback(null);
    try {
      await sendPasswordResetEmail(auth, userProfile.email, {
        url: window.location.origin,
      });
      setResetFeedback({
        tone: 'success',
        message: `Password reset email sent to ${userProfile.email}.`,
      });
    } catch (err) {
      setResetFeedback({
        tone: 'error',
        message: mapFirebaseAuthError(err).message,
      });
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Page Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-[#17152A] tracking-tight">Account &amp; Profile</h1>
        <p className="text-sm text-[#77758A]">
          Manage your personal learner information, avatar URL, and authentication settings.
        </p>
      </div>

      {/* Identity Overview Card */}
      <Card padding="md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <UserAvatar
              firstName={firstName}
              lastName={lastName}
              imageUrl={profileImageUrl}
              size="xl"
            />
            <div className="min-w-0 space-y-1">
              <h2 className="text-lg font-bold text-[#17152A] truncate">
                {userProfile.firstName} {userProfile.lastName}
              </h2>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#77758A]">
                <span className="font-mono text-[#35216B]">@{userProfile.username}</span>
                <span aria-hidden="true">·</span>
                <span>{LEARNER_CATEGORY_LABELS[userProfile.learnerCategory]}</span>
                {userProfile.institution && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{userProfile.institution}</span>
                  </>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#77758A] pt-0.5">
                <span className="inline-flex items-center gap-1 text-[#059669] font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Email verified
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#7655D9]" />
                  {serverSessionVerified ? 'Server session verified' : 'Active session'}
                </span>
              </div>
            </div>
          </div>

          <div className="text-xs text-[#77758A] space-y-1 sm:text-right shrink-0 tabular-nums">
            <div className="inline-flex sm:flex items-center sm:justify-end gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Joined {new Date(userProfile.createdAt).toLocaleDateString()}</span>
            </div>
            <div>Updated {new Date(userProfile.updatedAt).toLocaleDateString()}</div>
          </div>
        </div>
      </Card>

      {/* Profile Editor Form */}
      <Card padding="lg">
        <form onSubmit={handleSave} className="space-y-5" noValidate>
          <div className="flex items-center justify-between border-b border-[#E5E3F1] pb-4">
            <div>
              <h3 className="text-base font-bold text-[#17152A]">Profile Details</h3>
              <p className="text-xs text-[#77758A] mt-0.5">
                Update your permitted learner details below.
              </p>
            </div>
          </div>

          {saveFeedback && (
            <StatusBanner
              tone={saveFeedback.tone}
              message={saveFeedback.message}
              onDismiss={() => setSaveFeedback(null)}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="First name"
              htmlFor="profile-first-name"
              required
              error={fieldErrors.firstName}
            >
              <input
                id="profile-first-name"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                maxLength={60}
                className={inputBaseClass}
                required
              />
            </FormField>

            <FormField
              label="Last name"
              htmlFor="profile-last-name"
              required
              error={fieldErrors.lastName}
            >
              <input
                id="profile-last-name"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                maxLength={60}
                className={inputBaseClass}
                required
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Username"
              htmlFor="profile-username"
              required
              error={fieldErrors.username}
              rightSlot={
                usernameStatus === 'checking' ? (
                  <span className="text-xs text-[#77758A]">Checking...</span>
                ) : usernameStatus === 'available' ? (
                  <span className="text-xs text-[#059669] font-medium">Available</span>
                ) : usernameStatus === 'taken' ? (
                  <span className="text-xs text-[#DC2626] font-medium">Already taken</span>
                ) : null
              }
            >
              <input
                id="profile-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={30}
                className={inputBaseClass}
                required
              />
            </FormField>

            <FormField
              label="Account email"
              htmlFor="profile-email"
              hint="Managed through your verified sign-in credentials."
            >
              <input
                id="profile-email"
                type="email"
                value={userProfile.email}
                disabled
                className={inputBaseClass}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Learner category" htmlFor="profile-category" required>
              <select
                id="profile-category"
                value={learnerCategory}
                onChange={(e) => setLearnerCategory(e.target.value as LearnerCategory)}
                className={inputBaseClass}
              >
                <option value="secondary_school_student">Secondary school student</option>
                <option value="university_student">University student</option>
                <option value="independent_learner">Independent learner</option>
              </select>
            </FormField>

            <FormField
              label="Institution"
              htmlFor="profile-institution"
              error={fieldErrors.institution}
              hint={
                learnerCategory === 'independent_learner'
                  ? 'Optional for independent learners'
                  : 'School, college, or university name'
              }
            >
              <input
                id="profile-institution"
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Enter your school or university"
                maxLength={120}
                className={inputBaseClass}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Phone number (optional)"
              htmlFor="profile-phone"
              error={fieldErrors.phoneNumber}
            >
              <input
                id="profile-phone"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+44 7700 900123"
                maxLength={24}
                className={inputBaseClass}
              />
            </FormField>

            <FormField
              label="Profile image URL (optional)"
              htmlFor="profile-image-url"
              error={fieldErrors.profileImageUrl}
              hint="Must use an https:// image URL"
            >
              <input
                id="profile-image-url"
                type="url"
                value={profileImageUrl}
                onChange={(e) => setProfileImageUrl(e.target.value)}
                placeholder="https://example.com/avatar.jpg"
                maxLength={512}
                className={inputBaseClass}
              />
            </FormField>
          </div>

          {/* Read-only audit timestamps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E5E3F1] text-xs text-[#77758A] tabular-nums">
            <div>
              <span className="font-semibold text-[#17152A]">Account created:</span>{' '}
              {new Date(userProfile.createdAt).toLocaleString()}
            </div>
            <div>
              <span className="font-semibold text-[#17152A]">Last updated:</span>{' '}
              {new Date(userProfile.updatedAt).toLocaleString()}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button id="save-profile-btn" type="submit" variant="primary" loading={isSaving}>
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </Button>
          </div>
        </form>
      </Card>

      {/* Account Security & Session */}
      <Card padding="md" className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-[#17152A]">Security &amp; Session</h3>
          <p className="text-xs text-[#77758A] mt-0.5">
            Reset your password via email or sign out of your current EXAMORA AI session.
          </p>
        </div>

        {resetFeedback && (
          <StatusBanner
            tone={resetFeedback.tone}
            message={resetFeedback.message}
            onDismiss={() => setResetFeedback(null)}
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs text-[#77758A]">
            Signed in via{' '}
            <span className="font-semibold text-[#17152A]">
              {firebaseUser?.providerData?.[0]?.providerId === 'google.com'
                ? 'Google Sign-In'
                : 'Email & Password'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {firebaseUser?.providerData?.some((p) => p.providerId === 'password') && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                loading={resetLoading}
                onClick={handleSendPasswordReset}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Send Password Reset Email</span>
              </Button>
            )}

            <Button type="button" variant="ghost" size="sm" onClick={logout}>
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

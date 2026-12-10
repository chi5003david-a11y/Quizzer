import React, { useState, useEffect } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  RefreshCw,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  sendEmailVerification,
  verifyPasswordResetCode,
  confirmPasswordReset,
  applyActionCode,
  signOut,
  reload,
} from 'firebase/auth';
import { auth, googleProvider, mapFirebaseAuthError } from '../../lib/firebase';
import { BrandLogo } from '../ui/BrandLogo';
import { Button, Card, FormField, StatusBanner, inputBaseClass } from '../ui/DesignPrimitives';

export type AuthScreenMode =
  | 'signin'
  | 'signup'
  | 'reset_request'
  | 'reset_confirm'
  | 'verify_action';

interface AuthGateViewProps {
  initialMode?: AuthScreenMode;
  oobCode?: string | null;
  onActionParamsCleared?: () => void;
}

function validatePasswordStrength(password: string): {
  valid: boolean;
  checks: { label: string; met: boolean }[];
} {
  const checks = [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'Uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'Lowercase letter', met: /[a-z]/.test(password) },
    { label: 'Number', met: /[0-9]/.test(password) },
  ];
  return {
    valid: checks.every((c) => c.met),
    checks,
  };
}

export const AuthGateView: React.FC<AuthGateViewProps> = ({
  initialMode = 'signin',
  oobCode = null,
  onActionParamsCleared,
}) => {
  const [mode, setMode] = useState<AuthScreenMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDuplicateError, setIsDuplicateError] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Action link state (oobCode)
  const [resetEmailTarget, setResetEmailTarget] = useState<string>('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionCompleted, setActionCompleted] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // Handle Firebase email action codes (?mode=resetPassword or ?mode=verifyEmail)
  useEffect(() => {
    if (!oobCode) return;

    if (initialMode === 'reset_confirm') {
      setActionLoading(true);
      setErrorMsg(null);
      verifyPasswordResetCode(auth, oobCode)
        .then((targetEmail) => {
          setResetEmailTarget(targetEmail);
        })
        .catch((err) => {
          setErrorMsg(mapFirebaseAuthError(err).message);
        })
        .finally(() => {
          setActionLoading(false);
        });
    } else if (initialMode === 'verify_action') {
      setActionLoading(true);
      setErrorMsg(null);
      applyActionCode(auth, oobCode)
        .then(async () => {
          if (auth.currentUser) {
            await reload(auth.currentUser);
            await auth.currentUser.getIdToken(true);
          }
          setActionCompleted(true);
          setSuccessMsg('Your email address has been verified. You can now continue.');
          onActionParamsCleared?.();
        })
        .catch((err) => {
          setErrorMsg(mapFirebaseAuthError(err).message);
        })
        .finally(() => {
          setActionLoading(false);
        });
    }
  }, [oobCode, initialMode]);

  const switchMode = (nextMode: AuthScreenMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsDuplicateError(false);
    setPassword('');
    setConfirmPassword('');
    setActionCompleted(false);
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsDuplicateError(false);
    setIsSubmitting(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    const trimmedEmail = email.trim();

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, trimmedEmail, password);
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsDuplicateError(false);
    const trimmedEmail = email.trim();

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    const strength = validatePasswordStrength(password);
    if (!strength.valid) {
      setErrorMsg('Please satisfy all password requirements before continuing.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      try {
        await sendEmailVerification(cred.user, {
          url: window.location.origin,
        });
      } catch (verifyErr) {
        console.warn('Initial verification email could not be sent:', verifyErr);
      }
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
      setIsDuplicateError(!!mapped.isDuplicateAccount);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    const trimmedEmail = email.trim();

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail, {
        url: window.location.origin,
      });
      setSuccessMsg(
        `If an account exists for ${trimmedEmail}, password reset instructions have been sent to your inbox.`
      );
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      // Avoid enumerating accounts on user-not-found
      if (mapped.code === 'auth/user-not-found') {
        setSuccessMsg(
          `If an account exists for ${trimmedEmail}, password reset instructions have been sent to your inbox.`
        );
      } else {
        setErrorMsg(mapped.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordResetConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oobCode) return;
    setErrorMsg(null);

    const strength = validatePasswordStrength(password);
    if (!strength.valid) {
      setErrorMsg('Please satisfy all password requirements.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await confirmPasswordReset(auth, oobCode, password);
      setActionCompleted(true);
      setSuccessMsg('Your password has been updated. You can now sign in with your new password.');
      onActionParamsCleared?.();
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const passwordStrength = validatePasswordStrength(password);

  return (
    <div className="min-h-screen bg-[#F7F7FC] flex flex-col justify-between px-4 py-8 sm:py-12">
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-[430px] space-y-6 animate-fade-in">
          {/* Minimal Brand Mark */}
          <div className="flex justify-center">
            <BrandLogo size="lg" />
          </div>

          <Card padding="lg" className="shadow-sm">
            {/* Header */}
            <div className="mb-6 text-center space-y-1.5">
              <h1 className="text-xl font-bold text-[#17152A] tracking-tight">
                {mode === 'signin' && 'Sign in to EXAMORA AI'}
                {mode === 'signup' && 'Create your learner account'}
                {mode === 'reset_request' && 'Reset your password'}
                {mode === 'reset_confirm' && 'Set a new password'}
                {mode === 'verify_action' && 'Email verification'}
              </h1>
              <p className="text-sm text-[#77758A]">
                {mode === 'signin' && 'Access your study library, grounded exams, and analytics.'}
                {mode === 'signup' && 'Step 1 of 2 · Create credentials, then complete your profile.'}
                {mode === 'reset_request' && 'Enter your email address to receive a password reset link.'}
                {mode === 'reset_confirm' &&
                  (resetEmailTarget
                    ? `Updating password for ${resetEmailTarget}`
                    : 'Choose a strong password for your account.')}
                {mode === 'verify_action' && 'Confirming your email verification request.'}
              </p>
            </div>

            {/* Alerts */}
            {errorMsg && (
              <div className="mb-5">
                <StatusBanner
                  tone="error"
                  message={errorMsg}
                  action={
                    isDuplicateError ? (
                      <div className="flex flex-wrap gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => switchMode('signin')}
                          className="font-semibold underline text-[#35216B]"
                        >
                          Sign in instead
                        </button>
                        <button
                          type="button"
                          onClick={() => switchMode('reset_request')}
                          className="font-semibold underline text-[#7655D9]"
                        >
                          Reset password
                        </button>
                      </div>
                    ) : undefined
                  }
                />
              </div>
            )}

            {successMsg && (
              <div className="mb-5">
                <StatusBanner tone="success" message={successMsg} />
              </div>
            )}

            {/* Verify Email Action Handler View */}
            {mode === 'verify_action' && (
              <div className="space-y-4 text-center py-2">
                {actionLoading ? (
                  <div className="py-6 space-y-3">
                    <div className="w-8 h-8 rounded-full border-2 border-[#7655D9] border-t-transparent animate-spin mx-auto" />
                    <p className="text-sm text-[#77758A]">Verifying your email address...</p>
                  </div>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    onClick={() => switchMode('signin')}
                  >
                    <span>Continue to Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                )}
              </div>
            )}

            {/* Reset Password Completion View */}
            {mode === 'reset_confirm' && (
              <>
                {actionLoading ? (
                  <div className="py-8 text-center space-y-3">
                    <div className="w-8 h-8 rounded-full border-2 border-[#7655D9] border-t-transparent animate-spin mx-auto" />
                    <p className="text-sm text-[#77758A]">Validating reset link...</p>
                  </div>
                ) : actionCompleted ? (
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    onClick={() => switchMode('signin')}
                  >
                    <span>Return to Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <form onSubmit={handlePasswordResetConfirm} className="space-y-4" noValidate>
                    <FormField label="New password" htmlFor="reset-new-password" required>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#77758A] absolute left-3.5 top-3" />
                        <input
                          id="reset-new-password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Create a strong password"
                          className={`${inputBaseClass} pl-10 pr-10`}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          className="absolute right-3 top-2.5 p-0.5 text-[#77758A] hover:text-[#17152A]"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </FormField>

                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      {passwordStrength.checks.map((c) => (
                        <div
                          key={c.label}
                          className={`flex items-center gap-1.5 ${
                            c.met ? 'text-[#059669] font-medium' : 'text-[#77758A]'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{c.label}</span>
                        </div>
                      ))}
                    </div>

                    <FormField label="Confirm new password" htmlFor="reset-confirm-password" required>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#77758A] absolute left-3.5 top-3" />
                        <input
                          id="reset-confirm-password"
                          type={showPassword ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Repeat your new password"
                          className={`${inputBaseClass} pl-10`}
                          required
                        />
                      </div>
                    </FormField>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      loading={isSubmitting}
                      className="w-full"
                    >
                      <span>Update Password</span>
                    </Button>
                  </form>
                )}
              </>
            )}

            {/* Reset Password Request View */}
            {mode === 'reset_request' && (
              <form onSubmit={handlePasswordResetRequest} className="space-y-4" noValidate>
                <FormField label="Email address" htmlFor="reset-email" required>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#77758A] absolute left-3.5 top-3" />
                    <input
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@institution.edu"
                      className={`${inputBaseClass} pl-10`}
                      required
                    />
                  </div>
                </FormField>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={isSubmitting}
                  className="w-full"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Send Reset Link</span>
                </Button>
              </form>
            )}

            {/* Sign In & Sign Up Forms */}
            {(mode === 'signin' || mode === 'signup') && (
              <div className="space-y-5">
                <form
                  onSubmit={mode === 'signin' ? handleSignIn : handleSignUp}
                  className="space-y-4"
                  noValidate
                >
                  <FormField label="Email address" htmlFor="auth-email" required>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#77758A] absolute left-3.5 top-3" />
                      <input
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@institution.edu"
                        className={`${inputBaseClass} pl-10`}
                        required
                      />
                    </div>
                  </FormField>

                  <FormField
                    label="Password"
                    htmlFor="auth-password"
                    required
                    rightSlot={
                      mode === 'signin' ? (
                        <button
                          type="button"
                          onClick={() => switchMode('reset_request')}
                          className="text-xs font-medium text-[#7655D9] hover:text-[#35216B]"
                        >
                          Forgot password?
                        </button>
                      ) : undefined
                    }
                  >
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#77758A] absolute left-3.5 top-3" />
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className={`${inputBaseClass} pl-10 pr-10`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="absolute right-3 top-2.5 p-0.5 text-[#77758A] hover:text-[#17152A]"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </FormField>

                  {mode === 'signup' && (
                    <>
                      <div className="grid grid-cols-2 gap-1.5 text-xs">
                        {passwordStrength.checks.map((c) => (
                          <div
                            key={c.label}
                            className={`flex items-center gap-1.5 ${
                              c.met ? 'text-[#059669] font-medium' : 'text-[#77758A]'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>{c.label}</span>
                          </div>
                        ))}
                      </div>

                      <FormField label="Confirm password" htmlFor="auth-confirm-password" required>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-[#77758A] absolute left-3.5 top-3" />
                          <input
                            id="auth-confirm-password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Repeat your password"
                            className={`${inputBaseClass} pl-10`}
                            required
                          />
                        </div>
                      </FormField>
                    </>
                  )}

                  <Button
                    id="auth-submit-btn"
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={isSubmitting}
                    className="w-full"
                  >
                    <span>{mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </form>

                {/* Divider */}
                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-[#E5E3F1]" />
                  <span className="shrink mx-3 text-xs text-[#77758A]">or</span>
                  <div className="flex-grow border-t border-[#E5E3F1]" />
                </div>

                {/* Google Sign-In */}
                <Button
                  id="google-signin-btn"
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={isSubmitting}
                  onClick={handleGoogleSignIn}
                  className="w-full"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </Button>
              </div>
            )}

            {/* Mode Switch Footer */}
            <div className="mt-6 pt-5 border-t border-[#E5E3F1] text-center text-xs text-[#77758A]">
              {mode === 'signin' && (
                <p>
                  New to EXAMORA AI?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="font-semibold text-[#7655D9] hover:text-[#35216B]"
                  >
                    Create an account
                  </button>
                </p>
              )}
              {mode === 'signup' && (
                <p>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="font-semibold text-[#7655D9] hover:text-[#35216B]"
                  >
                    Sign in
                  </button>
                </p>
              )}
              {mode === 'reset_request' && (
                <p>
                  Remember your password?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="font-semibold text-[#7655D9] hover:text-[#35216B]"
                  >
                    Back to sign in
                  </button>
                </p>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Minimal Parent Company Attribution */}
      <footer className="text-center text-xs text-[#77758A] pt-6">
        EXAMORA AI · Powered by <span className="font-semibold text-[#35216B]">JoLight Technologies</span>
      </footer>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Email Verification Gate (Shown when Email/Password user is not verified)   */
/* -------------------------------------------------------------------------- */

interface EmailVerificationGateProps {
  email: string;
  onRefreshStatus: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export const EmailVerificationGate: React.FC<EmailVerificationGateProps> = ({
  email,
  onRefreshStatus,
  onSignOut,
}) => {
  const [resending, setResending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error' | 'info'; message: string } | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleResend = async () => {
    if (!auth.currentUser || cooldown > 0) return;
    setResending(true);
    setFeedback(null);
    try {
      await sendEmailVerification(auth.currentUser, { url: window.location.origin });
      setCooldown(30);
      setFeedback({
        tone: 'success',
        message: `Verification email sent to ${email}. Check your inbox or spam folder.`,
      });
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: mapFirebaseAuthError(err).message,
      });
    } finally {
      setResending(false);
    }
  };

  const handleCheckVerified = async () => {
    setChecking(true);
    setFeedback(null);
    try {
      await onRefreshStatus();
      if (!auth.currentUser?.emailVerified) {
        setFeedback({
          tone: 'info',
          message: 'Your email is not marked as verified yet. Click the link in your inbox, then try again.',
        });
      }
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: mapFirebaseAuthError(err).message,
      });
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7FC] flex flex-col justify-between px-4 py-8 sm:py-12">
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-[460px] space-y-6 animate-fade-in">
          <div className="flex justify-center">
            <BrandLogo size="lg" />
          </div>

          <Card padding="lg" className="space-y-5 shadow-sm">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-xl bg-[#EFEFFB] text-[#7655D9] flex items-center justify-center mx-auto">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h1 className="text-xl font-bold text-[#17152A]">Verify your email address</h1>
              <p className="text-sm text-[#77758A] leading-relaxed">
                We sent a verification link to <span className="font-semibold text-[#17152A]">{email}</span>.
                Verify your address to activate your EXAMORA AI account and complete your learner profile.
              </p>
            </div>

            {feedback && <StatusBanner tone={feedback.tone} message={feedback.message} />}

            <div className="space-y-2.5">
              <Button
                variant="primary"
                size="lg"
                loading={checking}
                onClick={handleCheckVerified}
                className="w-full"
              >
                <RefreshCw className="w-4 h-4" />
                <span>I&apos;ve Verified My Email</span>
              </Button>

              <Button
                variant="outline"
                size="lg"
                loading={resending}
                disabled={cooldown > 0}
                onClick={handleResend}
                className="w-full"
              >
                <Mail className="w-4 h-4" />
                <span>
                  {cooldown > 0 ? `Resend Email (${cooldown}s)` : 'Resend Verification Email'}
                </span>
              </Button>
            </div>

            <div className="pt-4 border-t border-[#E5E3F1] flex items-center justify-between text-xs text-[#77758A]">
              <span>Signed in as {email}</span>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1 font-semibold text-[#35216B] hover:text-[#7655D9]"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          </Card>
        </div>
      </div>

      <footer className="text-center text-xs text-[#77758A] pt-6">
        EXAMORA AI · JoLight Technologies
      </footer>
    </div>
  );
};

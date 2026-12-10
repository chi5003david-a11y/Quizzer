import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/* Button Primitive                                                           */
/* -------------------------------------------------------------------------- */

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7655D9] disabled:opacity-50 disabled:cursor-not-allowed';

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-[#7655D9] hover:bg-[#6444C4] text-white shadow-xs',
    secondary: 'bg-[#35216B] hover:bg-[#2B1A57] text-white shadow-xs',
    accent: 'bg-[#F4C84A] hover:bg-[#E8BA35] text-[#17152A] shadow-xs',
    outline:
      'bg-white hover:bg-[#F7F7FC] text-[#17152A] border border-[#E5E3F1] hover:border-[#CFCBE4]',
    ghost: 'bg-transparent hover:bg-[#EFEFFB] text-[#35216B]',
    danger: 'bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-xs',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'px-3 py-1.5 text-xs min-h-[34px]',
    md: 'px-4 py-2 text-sm min-h-[40px]',
    lg: 'px-5 py-2.5 text-sm min-h-[44px]',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
};

/* -------------------------------------------------------------------------- */
/* Card Primitive (Single-elevation, hairline border)                         */
/* -------------------------------------------------------------------------- */

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  className = '',
  children,
  ...props
}) => {
  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={`bg-white border border-[#E5E3F1] rounded-xl ${paddings[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Form Field, Input & Select                                                 */
/* -------------------------------------------------------------------------- */

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  required,
  hint,
  error,
  rightSlot,
  children,
}) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between gap-2">
      <label
        htmlFor={htmlFor}
        className="block text-xs font-semibold text-[#17152A]"
      >
        {label}
        {required && <span className="text-[#DC2626] ml-0.5">*</span>}
      </label>
      {rightSlot}
    </div>
    {children}
    {error ? (
      <p className="text-xs text-[#DC2626] font-medium" role="alert">
        {error}
      </p>
    ) : hint ? (
      <p className="text-xs text-[#77758A]">{hint}</p>
    ) : null}
  </div>
);

export const inputBaseClass =
  'w-full bg-white border border-[#DCD9EB] rounded-lg px-3.5 py-2.5 text-sm text-[#17152A] placeholder-[#9D9BAE] transition-colors focus:outline-none focus:border-[#7655D9] focus:ring-2 focus:ring-[#7655D9]/15 disabled:bg-[#F7F7FC] disabled:text-[#77758A]';

/* -------------------------------------------------------------------------- */
/* Status Alert Banner (Never hue-only: paired icon + explicit label)         */
/* -------------------------------------------------------------------------- */

interface StatusBannerProps {
  tone: 'success' | 'warning' | 'error' | 'info';
  title?: string;
  message: string;
  action?: React.ReactNode;
  onDismiss?: () => void;
}

export const StatusBanner: React.FC<StatusBannerProps> = ({
  tone,
  title,
  message,
  action,
  onDismiss,
}) => {
  const styles = {
    success: {
      wrap: 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]',
      icon: <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />,
    },
    warning: {
      wrap: 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]',
      icon: <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />,
    },
    error: {
      wrap: 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]',
      icon: <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />,
    },
    info: {
      wrap: 'bg-[#F0F9FF] border-[#BAE6FD] text-[#075985]',
      icon: <Info className="w-4 h-4 text-[#27B9D6] shrink-0 mt-0.5" />,
    },
  };

  return (
    <div
      className={`border rounded-xl p-3.5 text-xs flex items-start justify-between gap-3 ${styles[tone].wrap}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {styles[tone].icon}
        <div className="space-y-1 min-w-0">
          {title && <div className="font-semibold">{title}</div>}
          <p className="leading-relaxed">{message}</p>
          {action && <div className="pt-1">{action}</div>}
        </div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded hover:bg-black/5 shrink-0"
          aria-label="Dismiss message"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Safe User Avatar (Validates https URL, renders clean initials fallback)    */
/* -------------------------------------------------------------------------- */

interface UserAvatarProps {
  firstName?: string;
  lastName?: string;
  fallbackName?: string;
  imageUrl?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function isSafeHttpsUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  firstName,
  lastName,
  fallbackName,
  imageUrl,
  size = 'md',
}) => {
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  const initials = React.useMemo(() => {
    if (firstName || lastName) {
      return `${(firstName || '').charAt(0)}${(lastName || '').charAt(0)}`.toUpperCase() || 'EA';
    }
    if (fallbackName) {
      const parts = fallbackName.trim().split(/\s+/);
      return parts.length >= 2
        ? `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase()
        : parts[0].slice(0, 2).toUpperCase();
    }
    return 'EA';
  }, [firstName, lastName, fallbackName]);

  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-9 h-9 text-xs',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl',
  };

  const validUrl = isSafeHttpsUrl(imageUrl) && !imgFailed;

  return (
    <div
      className={`${sizes[size]} rounded-full bg-[#35216B] text-white font-bold flex items-center justify-center overflow-hidden shrink-0 border border-[#E5E3F1] select-none`}
    >
      {validUrl ? (
        <img
          src={imageUrl}
          alt={fallbackName || `${firstName || ''} ${lastName || ''}`.trim() || 'User avatar'}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Reusable Confirmation Dialog (Replaces native window.confirm in iframe)    */
/* -------------------------------------------------------------------------- */

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17152A]/45 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md bg-white border border-[#E5E3F1] rounded-xl shadow-xl p-6 space-y-4">
        <div className="space-y-1.5">
          <h3 id="confirm-dialog-title" className="text-base font-bold text-[#17152A]">
            {title}
          </h3>
          <p className="text-sm text-[#77758A] leading-relaxed">{description}</p>
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="outline" size="sm" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'danger' : 'primary'}
            size="sm"
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};

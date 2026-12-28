import { useEffect } from 'react';
import { CloseIcon, HelpIcon } from '../ui/Icons';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ForgotPasswordModal({
  isOpen,
  onClose,
}: ForgotPasswordModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="forgot-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-light-inverse-surface/50 p-gutter-md flex items-center justify-center"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-start justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-9 h-9 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
              <HelpIcon className="w-5 h-5" />
            </div>
            <h3
              id="forgot-modal-title"
              className="font-headline text-headline-md text-light-on-surface"
            >
              Password Assistance
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close password assistance dialog"
            className="p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface cursor-pointer transition-colors duration-state-change"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Because College Compass accounts are managed by our counseling team,
          password resets are handled directly for security:
        </p>

        <div className="flex flex-col gap-gutter-sm bg-light-surface-container-low p-gutter-md rounded-md border border-light-outline-variant">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-md text-light-on-surface">
              For Students &amp; Parents
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Contact your assigned College Compass counselor or call the
              Chennai counseling desk to receive a temporary password reset.
            </span>
          </div>
          <div className="pt-gutter-xs border-t border-light-outline-variant flex flex-col gap-0.5">
            <span className="font-label text-label-md text-light-on-surface">
              For Administrators
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Reach out to the lead platform administrator at{' '}
              <a
                href="mailto:support@mycollegecompass.in"
                className="text-light-primary font-medium hover:underline"
              >
                support@mycollegecompass.in
              </a>
              .
            </span>
          </div>
        </div>

        <div className="flex justify-end pt-gutter-xs">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer transition-colors duration-state-change"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}

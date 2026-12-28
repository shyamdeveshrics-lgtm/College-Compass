import { CheckCircleIcon, CloseIcon } from '../ui/Icons';

interface LogoutBannerProps {
  onDismiss: () => void;
}

export function LogoutBanner({ onDismiss }: LogoutBannerProps) {
  return (
    <div
      role="status"
      className="p-gutter-md rounded-md bg-success-container border border-success/25 text-on-success-container flex items-start justify-between gap-gutter-md"
    >
      <div className="flex items-start gap-gutter-sm">
        <CheckCircleIcon className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-label-lg">
            You have been signed out
          </span>
          <span className="font-body text-body-sm">
            Your session ended safely. Select your account category below to
            sign in again.
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss logout notice"
        className="text-on-success-container hover:opacity-75 p-1 rounded cursor-pointer transition-opacity duration-state-change"
      >
        <CloseIcon className="w-4 h-4" />
      </button>
    </div>
  );
}

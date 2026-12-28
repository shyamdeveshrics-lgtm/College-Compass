import type { AuthAlertState } from '../../types/auth';
import {
  CheckCircleIcon,
  ErrorIcon,
  InfoIcon,
  WarningIcon,
} from '../ui/Icons';

interface AuthAlertProps {
  alert: AuthAlertState;
}

const variantStyles = {
  error: {
    container:
      'border-light-error/30 bg-light-error-container text-light-on-error-container',
    Icon: ErrorIcon,
  },
  warning: {
    container:
      'border-warning/30 bg-warning-container text-on-warning-container',
    Icon: WarningIcon,
  },
  success: {
    container:
      'border-success/30 bg-success-container text-on-success-container',
    Icon: CheckCircleIcon,
  },
  info: {
    container: 'border-info/30 bg-info-container text-on-info-container',
    Icon: InfoIcon,
  },
};

export function AuthAlert({ alert }: AuthAlertProps) {
  const { container, Icon } = variantStyles[alert.variant];

  return (
    <div
      role={alert.variant === 'error' || alert.variant === 'warning' ? 'alert' : 'status'}
      className={`p-gutter-md rounded-md border flex items-start gap-gutter-sm ${container}`}
    >
      <Icon className="w-5 h-5 shrink-0 mt-0.5" />
      <div className="flex flex-col gap-0.5">
        <span className="font-label text-label-lg">{alert.title}</span>
        <span className="font-body text-body-sm">{alert.message}</span>
      </div>
    </div>
  );
}

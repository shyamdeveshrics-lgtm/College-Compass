import type { CounselingStatus, InquiryStatus } from '../../types/models';

const inquiryMeta: Record<
  InquiryStatus,
  { label: string; light: string; dark: string }
> = {
  PENDING: {
    label: 'Pending',
    light: 'bg-warning-container text-on-warning-container border-warning/25',
    dark: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    light: 'bg-info-container text-on-info-container border-info/25',
    dark: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
  },
  COUNSELOR_ASSIGNED: {
    label: 'Counselor Assigned',
    light: 'bg-success-container text-on-success-container border-success/25',
    dark: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  },
  WAITING_LIST: {
    label: 'Waiting List',
    light: 'bg-warning-container text-on-warning-container border-warning/25',
    dark: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  },
  JOINED: {
    label: 'Joined',
    light: 'bg-success-container text-on-success-container border-success/25',
    dark: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
  },
  CLOSED: {
    label: 'Closed',
    light: 'bg-light-surface-container-highest text-light-on-surface-variant border-light-outline-variant',
    dark: 'bg-slate-700/50 text-slate-300 border-slate-600',
  },
};

const counselingMeta: Record<
  CounselingStatus,
  { label: string; light: string; dark: string }
> = {
  REQUESTED: {
    label: 'Requested',
    light: 'bg-warning-container text-on-warning-container border-warning/25',
    dark: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  },
  APPROVED: {
    label: 'Approved',
    light: 'bg-info-container text-on-info-container border-info/25',
    dark: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  },
  SCHEDULED: {
    label: 'Scheduled',
    light: 'bg-success-container text-on-success-container border-success/25',
    dark: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
  },
  COMPLETED: {
    label: 'Completed',
    light: 'bg-success-container text-on-success-container border-success/25',
    dark: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
  },
  REJECTED: {
    label: 'Rejected',
    light: 'bg-light-error-container text-light-on-error-container border-light-error/25',
    dark: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
  },
  CANCELLED: {
    label: 'Cancelled',
    light: 'bg-light-surface-container-highest text-light-on-surface-variant border-light-outline-variant',
    dark: 'bg-slate-700/50 text-slate-300 border-slate-600',
  },
};

export function InquiryStatusBadge({
  status,
  theme = 'light',
}: {
  status: InquiryStatus;
  theme?: 'light' | 'dark';
}) {
  const meta = inquiryMeta[status] ?? inquiryMeta.PENDING;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border font-label text-label-sm whitespace-nowrap ${
        theme === 'dark' ? meta.dark : meta.light
      }`}
    >
      {meta.label}
    </span>
  );
}

export function CounselingStatusBadge({
  status,
  theme = 'light',
}: {
  status: CounselingStatus;
  theme?: 'light' | 'dark';
}) {
  const meta = counselingMeta[status] ?? counselingMeta.REQUESTED;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border font-label text-label-sm whitespace-nowrap ${
        theme === 'dark' ? meta.dark : meta.light
      }`}
    >
      {meta.label}
    </span>
  );
}

export function ActiveBadge({
  isActive,
  theme = 'dark',
}: {
  isActive: boolean;
  theme?: 'light' | 'dark';
}) {
  const classes =
    theme === 'dark'
      ? isActive
        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
        : 'bg-rose-500/15 text-rose-300 border-rose-400/35'
      : isActive
        ? 'bg-success-container text-on-success-container border-success/25'
        : 'bg-light-error-container text-light-on-error-container border-light-error/25';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-label text-label-sm whitespace-nowrap ${classes}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isActive ? 'bg-emerald-400' : 'bg-rose-400'
        }`}
      />
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}

import type { CounselingStatus, InquiryStatus } from '../../types/models';

const inquiryMeta: Record<
  InquiryStatus,
  { label: string; light: string; dark: string }
> = {
  PENDING: {
    label: 'Pending',
    light: 'bg-warning-container text-on-warning-container border-warning/25',
    dark: 'bg-admin-warning/15 text-[#7C5800] border-admin-warning/40',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    light: 'bg-info-container text-on-info-container border-info/25',
    dark: 'bg-info-container text-info border-info/25',
  },
  COUNSELOR_ASSIGNED: {
    label: 'Counselor Assigned',
    light: 'bg-success-container text-on-success-container border-success/25',
    dark: 'bg-admin-success/12 text-admin-success border-admin-success/30',
  },
  WAITING_LIST: {
    label: 'Waiting List',
    light: 'bg-warning-container text-on-warning-container border-warning/25',
    dark: 'bg-admin-warning/15 text-[#7C5800] border-admin-warning/40',
  },
  JOINED: {
    label: 'Joined',
    light: 'bg-success-container text-on-success-container border-success/25',
    dark: 'bg-admin-success/15 text-admin-success border-admin-success/35',
  },
  CLOSED: {
    label: 'Closed',
    light: 'bg-light-surface-container-highest text-light-on-surface-variant border-light-outline-variant',
    dark: 'bg-admin-sidebar text-admin-muted border-admin-border',
  },
};

const counselingMeta: Record<
  CounselingStatus,
  { label: string; light: string; dark: string }
> = {
  REQUESTED: {
    label: 'Requested',
    light: 'bg-warning-container text-on-warning-container border-warning/25',
    dark: 'bg-admin-warning/15 text-[#7C5800] border-admin-warning/40',
  },
  APPROVED: {
    label: 'Approved',
    light: 'bg-info-container text-on-info-container border-info/25',
    dark: 'bg-admin-success/12 text-admin-success border-admin-success/30',
  },
  SCHEDULED: {
    label: 'Scheduled',
    light: 'bg-success-container text-on-success-container border-success/25',
    dark: 'bg-admin-success/15 text-admin-success border-admin-success/35',
  },
  COMPLETED: {
    label: 'Completed',
    light: 'bg-success-container text-on-success-container border-success/25',
    dark: 'bg-admin-success/15 text-admin-success border-admin-success/35',
  },
  REJECTED: {
    label: 'Rejected',
    light: 'bg-light-error-container text-light-on-error-container border-light-error/25',
    dark: 'bg-light-error-container text-light-on-error-container border-light-error/30',
  },
  CANCELLED: {
    label: 'Cancelled',
    light: 'bg-light-surface-container-highest text-light-on-surface-variant border-light-outline-variant',
    dark: 'bg-admin-sidebar text-admin-muted border-admin-border',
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
        ? 'bg-admin-success/12 text-admin-success border-admin-success/30'
        : 'bg-light-error-container text-light-on-error-container border-light-error/30'
      : isActive
        ? 'bg-success-container text-on-success-container border-success/25'
        : 'bg-light-error-container text-light-on-error-container border-light-error/25';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-label text-label-sm whitespace-nowrap ${classes}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          theme === 'dark'
            ? isActive
              ? 'bg-admin-success'
              : 'bg-light-error'
            : isActive
              ? 'bg-emerald-400'
              : 'bg-rose-400'
        }`}
      />
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}

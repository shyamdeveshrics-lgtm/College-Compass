import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CloseIcon, SpinnerIcon } from '../../components/ui/Icons';
import { CounselingStatusBadge } from '../../components/ui/StatusBadge';
import { apiRequest, formatDate, formatDateTime } from '../../lib/api';
import type {
  ApiResponse,
  CounselingSession,
  CounselingStatus,
} from '../../types/models';

const statuses: CounselingStatus[] = [
  'REQUESTED',
  'APPROVED',
  'SCHEDULED',
  'COMPLETED',
  'REJECTED',
  'CANCELLED',
];

export function AdminCounselingPage() {
  const [sessions, setSessions] = useState<CounselingSession[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<CounselingSession | null>(null);
  const [status, setStatus] = useState<CounselingStatus>('REQUESTED');
  const [counselorName, setCounselorName] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const loadSessions = useCallback(async () => {
    setIsLoading(true);
    try {
      const q = statusFilter ? `?status=${statusFilter}` : '';
      const res = await apiRequest<ApiResponse<CounselingSession[]>>(
        `/admin/counseling${q}`
      );
      setSessions(res.data);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load sessions.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadSessions(), 0);
    return () => window.clearTimeout(timer);
  }, [loadSessions]);

  const openManage = (session: CounselingSession) => {
    setSelected(session);
    setStatus(session.status);
    setCounselorName(session.counselorName ?? '');
    setScheduledAt(
      session.scheduledAt ? session.scheduledAt.slice(0, 16) : ''
    );
    setMeetingLink(session.meetingLink ?? '');
    setAdminNotes(session.adminNotes ?? '');
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setIsSaving(true);
    setBanner(null);
    try {
      await apiRequest(`/admin/counseling/${selected.id}`, {
        method: 'PATCH',
        body: {
          status,
          counselorName: counselorName.trim() || null,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
          meetingLink: meetingLink.trim() || null,
          adminNotes: adminNotes.trim() || null,
        },
      });
      setSelected(null);
      setBanner({
        type: 'success',
        text: `Counseling session ${selected.referenceCode} updated.`,
      });
      await loadSessions();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update session.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-label text-label-sm text-admin-success uppercase tracking-wider">
            Session Scheduling
          </span>
          <h1 className="font-headline text-display-md-mobile sm:text-display-md text-admin-primary">
            Counseling Management
          </h1>
          <p className="font-body text-body-md text-admin-muted">
            Approve, reject, schedule, and update student counseling requests.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 rounded bg-admin-card border border-admin-border text-admin-text text-body-md focus:border-admin-primary focus:outline-none w-fit"
        >
          <option value="">All Statuses</option>
          {statuses.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </header>

      {banner && (
        <div
          className={`p-4 rounded-md border font-body text-body-sm ${
            banner.type === 'success'
              ? 'bg-admin-success/10 border-admin-success/30 text-admin-success'
              : 'bg-light-error-container border-light-error/30 text-light-on-error-container'
          }`}
        >
          {banner.text}
        </div>
      )}

      <section className="bg-admin-card border border-admin-border rounded-lg overflow-hidden shadow-[0_2px_10px_rgba(51,33,38,0.03)]">
        {isLoading ? (
          <div className="py-16 flex justify-center">
            <SpinnerIcon className="w-7 h-7 text-admin-primary animate-spin" />
          </div>
        ) : sessions.length === 0 ? (
          <p className="p-10 text-center text-admin-muted">
            No counseling requests found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-admin-sidebar border-b border-admin-border text-admin-text font-label text-label-sm">
                  <th className="p-4">Student</th>
                  <th className="p-4">Topic &amp; Mode</th>
                  <th className="p-4">Schedule</th>
                  <th className="p-4">Counselor</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-border text-body-sm">
                {sessions.map((session) => (
                  <tr
                    key={session.id}
                    className="hover:bg-admin-bg/70"
                  >
                    <td className="p-4">
                      <p className="text-admin-text font-medium">
                        {session.student?.studentProfile?.fullName ||
                          session.student?.fullName ||
                          session.student?.username}
                      </p>
                      <p className="font-mono text-xs text-admin-muted">
                        {session.referenceCode}
                      </p>
                    </td>
                    <td className="p-4">
                      <p className="text-admin-text">{session.topic}</p>
                      <p className="text-xs text-admin-muted">
                        {session.counselingType.replace('_', ' ')}
                      </p>
                    </td>
                    <td className="p-4 text-admin-text">
                      {session.scheduledAt
                        ? formatDateTime(session.scheduledAt)
                        : session.preferredDate
                          ? `Pref: ${formatDate(session.preferredDate)}`
                          : 'Unscheduled'}
                    </td>
                    <td className="p-4 text-admin-muted">
                      {session.counselorName || 'Unassigned'}
                    </td>
                    <td className="p-4">
                      <CounselingStatusBadge
                        status={session.status}
                        theme="dark"
                      />
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => openManage(session)}
                        className="px-3 py-1.5 rounded bg-admin-primary text-white font-label text-label-sm hover:bg-admin-primary-hover cursor-pointer transition-colors"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 bg-admin-text/50 p-4 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-admin-card border border-admin-border rounded-lg p-6 flex flex-col gap-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-admin-border pb-3">
              <div>
                <h2 className="font-headline text-headline-md text-admin-primary">
                  Manage Session
                </h2>
                <p className="font-mono text-xs text-admin-muted">
                  {selected.referenceCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 text-admin-muted hover:text-admin-primary cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {selected.studentNotes && (
              <div className="p-3 rounded bg-admin-bg border border-admin-border text-body-sm text-admin-text">
                <p className="font-label text-label-sm text-admin-muted mb-1">
                  Student Notes
                </p>
                {selected.studentNotes}
              </div>
            )}

            <form onSubmit={handleSave} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Status
                </span>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as CounselingStatus)
                  }
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                >
                  {statuses.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Counselor Name
                </span>
                <input
                  value={counselorName}
                  onChange={(e) => setCounselorName(e.target.value)}
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Scheduled Date &amp; Time
                </span>
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Meeting Link (for video sessions)
                </span>
                <input
                  type="url"
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Admin Notes (visible to student)
                </span>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <div className="flex justify-end gap-3 pt-2 border-t border-admin-border">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded border border-admin-border text-admin-text hover:bg-admin-bg font-label text-label-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded bg-admin-primary text-white hover:bg-admin-primary-hover font-label text-label-md cursor-pointer disabled:opacity-60 transition-colors"
                >
                  {isSaving && <SpinnerIcon className="w-4 h-4 animate-spin" />}
                  Save Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

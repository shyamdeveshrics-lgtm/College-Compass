import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AuthAlert } from '../../components/auth/AuthAlert';
import { CalendarIcon, SpinnerIcon } from '../../components/ui/Icons';
import { CounselingStatusBadge } from '../../components/ui/StatusBadge';
import { apiRequest, formatDate, formatDateTime } from '../../lib/api';
import type {
  ApiResponse,
  CounselingSession,
  CounselingType,
} from '../../types/models';

const counselingModes: {
  id: CounselingType;
  label: string;
  desc: string;
}[] = [
  {
    id: 'PHONE',
    label: 'Phone Call',
    desc: 'Direct guidance call with your assigned counselor.',
  },
  {
    id: 'VIDEO',
    label: 'Video Session',
    desc: 'Online consultation for students & parents together.',
  },
  {
    id: 'IN_PERSON',
    label: 'In-Person Desk',
    desc: 'Visit our Chennai counseling desk by appointment.',
  },
];

export function StudentCounselingPage() {
  const [sessions, setSessions] = useState<CounselingSession[]>([]);
  const [topic, setTopic] = useState('');
  const [counselingType, setCounselingType] =
    useState<CounselingType>('PHONE');
  const [preferredDate, setPreferredDate] = useState('');
  const [studentNotes, setStudentNotes] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  const loadSessions = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiRequest<ApiResponse<CounselingSession[]>>(
        '/student/counseling'
      );
      setSessions(res.data);
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Unable to load counseling sessions',
        message: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadSessions(), 0);
    return () => window.clearTimeout(timer);
  }, [loadSessions]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);

    if (!topic.trim()) {
      setFeedback({
        variant: 'error',
        title: 'Topic Required',
        message: 'Please enter what you would like to discuss.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest<ApiResponse<CounselingSession>>('/student/counseling', {
        method: 'POST',
        body: {
          topic: topic.trim(),
          counselingType,
          preferredDate: preferredDate || undefined,
          studentNotes: studentNotes.trim() || undefined,
        },
      });
      setTopic('');
      setPreferredDate('');
      setStudentNotes('');
      setFeedback({
        variant: 'success',
        title: 'Counseling Requested',
        message:
          'Your request has been received. A counselor will confirm your slot shortly.',
      });
      await loadSessions();
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Request Failed',
        message:
          err instanceof Error ? err.message : 'Unable to request session.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
          One-on-One Guidance
        </span>
        <h1 className="font-headline text-display-md-mobile sm:text-display-md text-light-on-surface">
          Counseling
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Book a consultation with our admission counselors for course selection
          and college shortlisting.
        </p>
      </header>

      {feedback && <AuthAlert alert={feedback} />}

      {/* Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {counselingModes.map((mode) => {
          const selected = counselingType === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => setCounselingType(mode.id)}
              className={`text-left p-5 rounded-lg border cursor-pointer transition-colors ${
                selected
                  ? 'bg-white border-2 border-light-primary shadow-sm'
                  : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary'
              }`}
            >
              <div className="flex items-center justify-between">
                <CalendarIcon className="w-5 h-5 text-light-primary" />
                {selected && (
                  <span className="px-2 py-0.5 rounded-full bg-accent text-on-accent font-label text-label-sm">
                    Selected
                  </span>
                )}
              </div>
              <h3 className="font-title text-title-md text-light-on-surface mt-2">
                {mode.label}
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                {mode.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Request Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4"
      >
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Request a Counseling Session
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Topic *</span>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Engineering college shortlist for 185 cutoff"
              className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Preferred Date</span>
            <input
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Additional Notes</span>
          <textarea
            rows={2}
            value={studentNotes}
            onChange={(e) => setStudentNotes(e.target.value)}
            placeholder="Preferred time window or questions you want to cover..."
            className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
          />
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-white font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 cursor-pointer transition-colors"
          >
            {isSubmitting && <SpinnerIcon className="w-4 h-4 animate-spin" />}
            <span>
              {isSubmitting ? 'Submitting...' : 'Submit Counseling Request'}
            </span>
          </button>
        </div>
      </form>

      {/* Sessions List */}
      <section className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          My Requests &amp; Sessions ({sessions.length})
        </h2>

        {isLoading ? (
          <div className="py-10 flex justify-center">
            <SpinnerIcon className="w-7 h-7 text-light-primary animate-spin" />
          </div>
        ) : sessions.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant p-6 bg-light-surface-container-low rounded-md text-center">
            No counseling sessions requested yet.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {sessions.map((session) => (
              <article
                key={session.id}
                className="p-4 rounded-md border border-light-outline-variant bg-light-surface flex flex-col gap-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs text-light-on-surface-variant">
                      {session.referenceCode} ·{' '}
                      {session.counselingType.replace('_', ' ')}
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {session.topic}
                    </h3>
                  </div>
                  <CounselingStatusBadge status={session.status} />
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-1 font-body text-body-sm text-light-on-surface-variant">
                  <span>
                    Preferred: {formatDate(session.preferredDate)}
                  </span>
                  {session.scheduledAt && (
                    <span className="text-light-primary font-medium">
                      Scheduled: {formatDateTime(session.scheduledAt)}
                    </span>
                  )}
                  {session.counselorName && (
                    <span>Counselor: {session.counselorName}</span>
                  )}
                </div>

                {session.meetingLink && (
                  <a
                    href={session.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="font-label text-label-sm text-light-primary hover:underline w-fit"
                  >
                    Join Video Session →
                  </a>
                )}

                {session.adminNotes && (
                  <p className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface">
                    {session.adminNotes}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

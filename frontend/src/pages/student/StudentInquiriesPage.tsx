import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AuthAlert } from '../../components/auth/AuthAlert';
import { ArrowForwardIcon, SpinnerIcon } from '../../components/ui/Icons';
import { InquiryStatusBadge } from '../../components/ui/StatusBadge';
import { apiRequest, formatDate } from '../../lib/api';
import type {
  ApiResponse,
  College,
  CourseSummary,
  Inquiry,
} from '../../types/models';

export function StudentInquiriesPage() {
  const [searchParams] = useSearchParams();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [colleges, setColleges] = useState<College[]>([]);
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [collegeId, setCollegeId] = useState(searchParams.get('collegeId') ?? '');
  const [courseId, setCourseId] = useState(searchParams.get('courseId') ?? '');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [inqRes, colRes, crsRes] = await Promise.all([
        apiRequest<ApiResponse<Inquiry[]>>('/student/inquiries'),
        apiRequest<ApiResponse<College[]>>('/catalog/colleges'),
        apiRequest<ApiResponse<CourseSummary[]>>('/catalog/courses'),
      ]);
      setInquiries(inqRes.data);
      setColleges(colRes.data);
      setCourses(crsRes.data);
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Unable to load inquiries',
        message: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);

    if (!collegeId || !courseId) {
      setFeedback({
        variant: 'error',
        title: 'Missing Selection',
        message: 'Please select both a preferred college and a course.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest<ApiResponse<Inquiry>>('/student/inquiries', {
        method: 'POST',
        body: {
          collegeId,
          courseId,
          message: message.trim() || undefined,
        },
      });
      setMessage('');
      setFeedback({
        variant: 'success',
        title: 'Inquiry Submitted',
        message:
          'Your admission inquiry has been sent to the College Compass counseling team.',
      });
      await loadData();
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Submission Failed',
        message:
          err instanceof Error ? err.message : 'Unable to submit inquiry.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
          Admission Tracking
        </span>
        <h1 className="font-headline text-display-md-mobile sm:text-display-md text-light-on-surface">
          My Inquiries
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Submit a new college &amp; course inquiry and track counselor updates.
        </p>
      </header>

      {feedback && <AuthAlert alert={feedback} />}

      {/* Submit Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4"
      >
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Submit Admission Inquiry
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">
              Preferred Private College *
            </span>
            <select
              value={collegeId}
              onChange={(e) => setCollegeId(e.target.value)}
              className="px-3 py-2.5 rounded border border-light-outline-variant bg-white text-body-md focus:border-light-primary focus:outline-none"
            >
              <option value="">Select a college...</option>
              {colleges.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.city})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">
              Preferred Course *
            </span>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="px-3 py-2.5 rounded border border-light-outline-variant bg-white text-body-md focus:border-light-primary focus:outline-none"
            >
              <option value="">Select a course...</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.stream})
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">
            Questions or Notes for Your Counselor
          </span>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your scholarship questions, hostel preferences, or expected cutoff..."
            className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
          />
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-white font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 cursor-pointer transition-colors"
          >
            {isSubmitting ? (
              <SpinnerIcon className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowForwardIcon className="w-4 h-4" />
            )}
            <span>
              {isSubmitting ? 'Submitting...' : 'Submit Admission Inquiry'}
            </span>
          </button>
        </div>
      </form>

      {/* History */}
      <section className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Inquiry History ({inquiries.length})
        </h2>

        {isLoading ? (
          <div className="py-10 flex justify-center">
            <SpinnerIcon className="w-7 h-7 text-light-primary animate-spin" />
          </div>
        ) : inquiries.length === 0 ? (
          <div className="p-8 rounded-md bg-light-surface-container-low border border-light-outline-variant text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              No inquiries submitted yet. Use the form above to get started.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {inquiries.map((inq) => (
              <article
                key={inq.id}
                className="p-4 rounded-md border border-light-outline-variant bg-light-surface flex flex-col gap-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-mono text-xs text-light-on-surface-variant">
                      {inq.referenceCode} · Submitted {formatDate(inq.createdAt)}
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {inq.college?.name || inq.preferredCollegeText}
                    </h3>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Course: {inq.course?.name || inq.preferredCourseText}
                    </span>
                  </div>
                  <InquiryStatusBadge status={inq.status} />
                </div>

                {inq.message && (
                  <p className="font-body text-body-sm text-light-on-surface bg-white p-3 rounded border border-light-outline-variant">
                    {inq.message}
                  </p>
                )}

                {(inq.assignedCounselor || inq.adminResponse) && (
                  <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
                    {inq.assignedCounselor && (
                      <span className="font-label text-label-sm text-light-primary">
                        Assigned Counselor: {inq.assignedCounselor}
                      </span>
                    )}
                    {inq.adminResponse && (
                      <p className="font-body text-body-sm text-light-on-surface">
                        {inq.adminResponse}
                      </p>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

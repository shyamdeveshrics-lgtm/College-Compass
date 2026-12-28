import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowForwardIcon,
  BookIcon,
  BuildingIcon,
  CalendarIcon,
  MailIcon,
  MapPinIcon,
  SpinnerIcon,
} from '../../components/ui/Icons';
import {
  CounselingStatusBadge,
  InquiryStatusBadge,
} from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { apiRequest, formatDate, formatDateTime } from '../../lib/api';
import type {
  ApiResponse,
  College,
  CounselingSession,
  CourseSummary,
  Inquiry,
  StudentProfile,
} from '../../types/models';

interface DashboardData {
  profile: StudentProfile | null;
  stats: {
    totalInquiries: number;
    activeInquiries: number;
    activeCounselingCount: number;
    totalColleges: number;
    totalCourses: number;
    profileCompletion: number;
  };
  recentInquiries: Inquiry[];
  upcomingSessions: CounselingSession[];
  recommendedColleges: College[];
  recommendedCourses: CourseSummary[];
}

export function StudentDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await apiRequest<ApiResponse<DashboardData>>(
          '/student/dashboard'
        );
        if (active) setData(res.data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load dashboard.'
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3">
        <SpinnerIcon className="w-8 h-8 text-light-primary animate-spin" />
        <p className="font-body text-body-md text-light-on-surface-variant">
          Loading your dashboard...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 rounded-lg border border-light-error/30 bg-light-error-container text-light-on-error-container">
        <p className="font-label text-label-lg">Unable to load dashboard</p>
        <p className="font-body text-body-sm mt-1">{error}</p>
      </div>
    );
  }

  const firstName = (
    data.profile?.fullName ||
    user?.fullName ||
    user?.username ||
    'Student'
  ).split(/\s+/)[0];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
            Tamil Nadu Admission Guidance · 2026–27
          </span>
          <h1 className="font-headline text-display-md-mobile sm:text-display-md text-light-on-surface">
            Welcome back, {firstName}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Track your admission inquiries, explore curated private colleges,
            and manage your counseling sessions.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/student/colleges"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:border-light-primary transition-colors"
          >
            <BuildingIcon className="w-4 h-4" />
            <span>Explore Colleges</span>
          </Link>
          <Link
            to="/student/inquiries"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-accent text-on-accent font-label text-label-lg hover:brightness-95 transition"
          >
            <MailIcon className="w-4 h-4" />
            <span>New Inquiry</span>
          </Link>
        </div>
      </header>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-label-md">Active Inquiries</span>
            <MailIcon className="w-5 h-5 text-light-primary" />
          </div>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {data.stats.activeInquiries}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            {data.stats.totalInquiries} total submitted
          </span>
        </div>

        <div className="bg-white border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-label-md">Counseling</span>
            <CalendarIcon className="w-5 h-5 text-light-primary" />
          </div>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {data.stats.activeCounselingCount}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Active requests &amp; sessions
          </span>
        </div>

        <div className="bg-white border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-label-md">Colleges Listed</span>
            <BuildingIcon className="w-5 h-5 text-light-primary" />
          </div>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {data.stats.totalColleges}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            {data.stats.totalCourses} courses available
          </span>
        </div>

        <div className="bg-white border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-label-md">Profile Progress</span>
            <span className="font-label text-label-md text-light-primary tabular-nums">
              {data.stats.profileCompletion}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden mt-2">
            <div
              className="h-full bg-light-primary rounded-full transition-all"
              style={{ width: `${data.stats.profileCompletion}%` }}
            />
          </div>
          <Link
            to="/student/profile"
            className="font-label text-label-sm text-light-primary hover:underline mt-1"
          >
            Update academic details →
          </Link>
        </div>
      </section>

      {/* Main Two-Column Section */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recent Inquiries */}
        <section className="xl:col-span-7 bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Recent Inquiries
            </h2>
            <Link
              to="/student/inquiries"
              className="font-label text-label-md text-light-primary hover:underline inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowForwardIcon className="w-4 h-4" />
            </Link>
          </div>

          {data.recentInquiries.length === 0 ? (
            <div className="p-6 rounded-md bg-light-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-2">
              <p className="font-body text-body-md text-light-on-surface">
                You haven&apos;t submitted any admission inquiries yet.
              </p>
              <Link
                to="/student/inquiries"
                className="font-label text-label-md text-light-primary hover:underline"
              >
                Submit your first inquiry →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant">
              {data.recentInquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      {inq.college?.name ||
                        inq.preferredCollegeText ||
                        'General Inquiry'}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {inq.course?.name || inq.preferredCourseText || '—'} ·{' '}
                      <span className="font-mono text-xs">
                        {inq.referenceCode}
                      </span>{' '}
                      · {formatDate(inq.createdAt)}
                    </span>
                  </div>
                  <InquiryStatusBadge status={inq.status} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Upcoming Counseling */}
        <section className="xl:col-span-5 bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Counseling Sessions
            </h2>
            <Link
              to="/student/counseling"
              className="font-label text-label-md text-light-primary hover:underline"
            >
              Manage
            </Link>
          </div>

          {data.upcomingSessions.length === 0 ? (
            <div className="p-6 rounded-md bg-light-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-2">
              <p className="font-body text-body-md text-light-on-surface">
                No counseling sessions requested yet.
              </p>
              <Link
                to="/student/counseling"
                className="font-label text-label-md text-light-primary hover:underline"
              >
                Request a session →
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {data.upcomingSessions.map((session) => (
                <div
                  key={session.id}
                  className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-label text-label-lg text-light-on-surface">
                      {session.topic}
                    </span>
                    <CounselingStatusBadge status={session.status} />
                  </div>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Mode: {session.counselingType.replace('_', ' ')} ·{' '}
                    {session.scheduledAt
                      ? formatDateTime(session.scheduledAt)
                      : session.preferredDate
                        ? `Preferred: ${formatDate(session.preferredDate)}`
                        : 'Pending schedule'}
                  </span>
                  {session.counselorName && (
                    <span className="font-body text-body-sm text-light-primary">
                      Counselor: {session.counselorName}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recommended Colleges */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Recommended Colleges
          </h2>
          <Link
            to="/student/colleges"
            className="font-label text-label-md text-light-primary hover:underline"
          >
            Browse all colleges →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.recommendedColleges.map((college) => (
            <Link
              key={college.id}
              to={`/student/colleges/${college.id}`}
              className="bg-white border border-light-outline-variant rounded-lg p-5 hover:border-light-primary transition-colors flex flex-col gap-2"
            >
              <span className="inline-flex w-fit px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-primary font-label text-label-sm">
                {college.category}
              </span>
              <h3 className="font-title text-title-md text-light-on-surface line-clamp-2">
                {college.name}
              </h3>
              <p className="inline-flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant">
                <MapPinIcon className="w-3.5 h-3.5" />
                {college.city}, {college.state}
              </p>
              <span className="mt-auto pt-2 font-label text-label-sm text-light-primary">
                {college._count?.courses ?? 0} courses · View details →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recommended Courses */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Popular Courses
          </h2>
          <Link
            to="/student/courses"
            className="font-label text-label-md text-light-primary hover:underline"
          >
            Browse all courses →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.recommendedCourses.map((course) => (
            <div
              key={course.id}
              className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between text-light-primary">
                <BookIcon className="w-5 h-5" />
                <span className="font-label text-label-sm">{course.level}</span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                {course.name}
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {course.stream} · {course.duration}
              </p>
              <span className="mt-auto pt-1 font-label text-label-sm text-light-on-surface-variant">
                Offered at {course._count?.colleges ?? 0} college(s)
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

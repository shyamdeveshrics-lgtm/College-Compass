import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookIcon,
  BuildingIcon,
  CalendarIcon,
  MailIcon,
  PlusIcon,
  SpinnerIcon,
  UsersIcon,
} from '../../components/ui/Icons';
import {
  CounselingStatusBadge,
  InquiryStatusBadge,
} from '../../components/ui/StatusBadge';
import { apiRequest, formatDate, formatDateTime } from '../../lib/api';
import type {
  ApiResponse,
  CounselingSession,
  Inquiry,
} from '../../types/models';

interface AdminDashboardData {
  stats: {
    totalStudents: number;
    activeStudents: number;
    totalColleges: number;
    totalCourses: number;
    totalInquiries: number;
    pendingInquiries: number;
    joinedInquiries: number;
    waitingListInquiries: number;
    upcomingCounselingCount: number;
  };
  recentInquiries: Inquiry[];
  recentCounseling: CounselingSession[];
}

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void apiRequest<ApiResponse<AdminDashboardData>>('/admin/dashboard')
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load dashboard.'
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3">
        <SpinnerIcon className="w-8 h-8 text-admin-primary animate-spin" />
        <p className="text-admin-muted font-body text-body-md">
          Loading admin overview...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 rounded-lg border border-light-error/30 bg-light-error-container text-light-on-error-container">
        {error || 'Unable to load dashboard.'}
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Students',
      value: data.stats.totalStudents,
      sub: `${data.stats.activeStudents} active accounts`,
      icon: UsersIcon,
      accent: 'text-admin-success',
      to: '/admin/students',
    },
    {
      label: 'Total Colleges',
      value: data.stats.totalColleges,
      sub: `${data.stats.totalCourses} courses listed`,
      icon: BuildingIcon,
      accent: 'text-admin-primary',
      to: '/admin/colleges',
    },
    {
      label: 'Total Inquiries',
      value: data.stats.totalInquiries,
      sub: `${data.stats.joinedInquiries} joined`,
      icon: MailIcon,
      accent: 'text-admin-success',
      to: '/admin/inquiries',
    },
    {
      label: 'Pending Inquiries',
      value: data.stats.pendingInquiries,
      sub: 'Needs review',
      icon: MailIcon,
      accent: 'text-[#9A6F00]',
      to: '/admin/inquiries',
    },
    {
      label: 'Counseling Queue',
      value: data.stats.upcomingCounselingCount,
      sub: 'Requested & scheduled',
      icon: CalendarIcon,
      accent: 'text-admin-success',
      to: '/admin/counseling',
    },
    {
      label: 'Courses',
      value: data.stats.totalCourses,
      sub: 'Across TN streams',
      icon: BookIcon,
      accent: 'text-admin-primary',
      to: '/admin/courses',
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="inline-flex items-center gap-2 font-label text-label-sm text-admin-success uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-admin-success" />
            Live Operations · 2026–27
          </span>
          <h1 className="font-headline text-display-md-mobile sm:text-display-md text-admin-primary">
            Admin CRM Dashboard
          </h1>
          <p className="font-body text-body-md text-admin-muted">
            Manage student accounts, partner colleges, courses, admission
            inquiries, and counseling schedules.
          </p>
        </div>

        <Link
          to="/admin/students"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-admin-gold text-admin-text font-label text-label-lg hover:brightness-95 transition w-fit shadow-sm"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Create Student Account</span>
        </Link>
      </header>

      {/* Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {statCards.map(({ label, value, sub, icon: Icon, accent, to }) => (
          <Link
            key={label}
            to={to}
            className="bg-admin-card border border-admin-border rounded-lg p-5 hover:border-admin-primary transition-colors flex flex-col gap-2 shadow-[0_2px_10px_rgba(51,33,38,0.03)]"
          >
            <div className="flex items-center justify-between text-admin-muted">
              <span className="font-label text-label-md">{label}</span>
              <Icon className={`w-5 h-5 ${accent}`} />
            </div>
            <span className="font-headline text-display-md-mobile text-admin-text tabular-nums">
              {value}
            </span>
            <span className={`font-body text-body-sm ${accent}`}>{sub}</span>
          </Link>
        ))}
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recent Inquiries */}
        <section className="xl:col-span-7 bg-admin-card border border-admin-border rounded-lg p-6 flex flex-col gap-4 shadow-[0_2px_10px_rgba(51,33,38,0.03)]">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-admin-primary">
              Recent Inquiries
            </h2>
            <Link
              to="/admin/inquiries"
              className="font-label text-label-sm text-admin-primary hover:text-admin-primary-hover hover:underline"
            >
              Manage all →
            </Link>
          </div>

          {data.recentInquiries.length === 0 ? (
            <p className="p-6 rounded bg-admin-bg border border-admin-border text-admin-muted text-center font-body text-body-sm">
              No student inquiries submitted yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-admin-border text-admin-muted font-label text-label-sm bg-admin-sidebar/50">
                    <th className="py-2.5 px-3">Student</th>
                    <th className="py-2.5 px-3">College</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-admin-border text-body-sm">
                  {data.recentInquiries.map((inq) => (
                    <tr key={inq.id} className="hover:bg-admin-bg/60">
                      <td className="py-3 px-3">
                        <p className="text-admin-text font-medium">
                          {inq.student?.studentProfile?.fullName ||
                            inq.student?.fullName ||
                            inq.student?.username}
                        </p>
                        <p className="text-xs text-admin-muted font-mono">
                          {inq.referenceCode}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-admin-text">
                        {inq.college?.shortName ||
                          inq.college?.name ||
                          inq.preferredCollegeText ||
                          '—'}
                      </td>
                      <td className="py-3 px-3 text-admin-muted whitespace-nowrap">
                        {formatDate(inq.createdAt)}
                      </td>
                      <td className="py-3 px-3">
                        <InquiryStatusBadge status={inq.status} theme="dark" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent Counseling */}
        <section className="xl:col-span-5 bg-admin-card border border-admin-border rounded-lg p-6 flex flex-col gap-4 shadow-[0_2px_10px_rgba(51,33,38,0.03)]">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-admin-primary">
              Counseling Requests
            </h2>
            <Link
              to="/admin/counseling"
              className="font-label text-label-sm text-admin-primary hover:text-admin-primary-hover hover:underline"
            >
              Manage all →
            </Link>
          </div>

          {data.recentCounseling.length === 0 ? (
            <p className="p-6 rounded bg-admin-bg border border-admin-border text-admin-muted text-center font-body text-body-sm">
              No counseling requests yet.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {data.recentCounseling.map((session) => (
                <div
                  key={session.id}
                  className="p-4 rounded-md bg-admin-bg border border-admin-border flex flex-col gap-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-label text-label-lg text-admin-text">
                      {session.topic}
                    </span>
                    <CounselingStatusBadge
                      status={session.status}
                      theme="dark"
                    />
                  </div>
                  <span className="font-body text-body-sm text-admin-muted">
                    {session.student?.studentProfile?.fullName ||
                      session.student?.fullName ||
                      session.student?.username}{' '}
                    · {session.counselingType.replace('_', ' ')}
                  </span>
                  <span className="font-body text-xs text-admin-success font-medium">
                    {session.scheduledAt
                      ? `Scheduled: ${formatDateTime(session.scheduledAt)}`
                      : session.preferredDate
                        ? `Preferred: ${formatDate(session.preferredDate)}`
                        : 'Awaiting schedule'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
